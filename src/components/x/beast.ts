import { BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, FloatType, type IUniform, Mesh, NearestFilter, RGBAFormat, ShaderMaterial, Vector3 } from "three";
import { bodyLength, type Model } from "./sculpt";

export const joints = 112;

const paints = { uSkin: "#2FA866", uBack: "#157A58", uBelly: "#F3DE9F", uMane: "#0F6A5A", uHorn: "#C98F4E" };

/** Colours are mixed exactly as written, with no conversion. */
export const tint = (hex: string) => new Color().setStyle(hex, "srgb-linear");

// Everything is placed in picture pixels, the same ones the still frames were
// drawn in, so the live scene lines up with them at any screen size.
export const printing = /* glsl */ `
  uniform vec4 uFrame; // left and top of the visible picture, canvas height, screen pixels per picture pixel
  uniform vec2 uFull, uMoonAt, uFade;
  uniform float uDot, uRage, uFlash, uMoonSize, uOpen;
  uniform vec3 uSkyLow, uSkyHigh, uHaze, uTop, uGlow, uInk;
  const vec3 night = vec3(0.043, 0.071, 0.067);

  vec2 place() { return uFrame.xy + vec2(gl_FragCoord.x, uFrame.z - gl_FragCoord.y) / uFrame.w; }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // Printed dots that grow with the tone.
  float dots(vec2 px, float tone) {
    vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * px / uDot;
    float r = sqrt(clamp(tone, 0.0, 1.0)) * 0.72, e = 1.1 / uDot / uFrame.w;
    return (1.0 - smoothstep(r - e, r + e, length(fract(q) - 0.5))) * min(1.0, r / e);
  }
  float moonlight(vec2 px) {
    float r = length((px - uMoonAt) * vec2(1.0, 1.12)) / uMoonSize;
    return exp(-r * r * 1.4);
  }
  // Paper grain, and the fade into the page above and below.
  vec3 print(vec3 color, vec2 px) {
    color += (hash(floor(px * 1.5)) - 0.5) * 0.022;
    return mix(night, color, smoothstep(0.0, max(uFade.x, 0.001), px.y) * smoothstep(0.0, max(uFade.y, 0.001), uFull.y - px.y));
  }
`;

const vertexShader = /* glsl */ `
  uniform sampler2D uSpine;
  uniform vec3 uHead[4]; // origin, forward, up, side
  uniform float uTime, uJaw, uDrag, uSwim;
  attribute vec4 aData;
  attribute vec2 aMore;
  varying vec3 vLocal, vNormal;
  varying vec4 vData;
  varying float vOpen, vDepth;
  #ifdef INK
  uniform vec4 uFrame;
  uniform vec2 uScreen;
  uniform vec3 uKey;
  uniform float uLine;
  #endif

  vec2 turn(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }

  void main() {
    vec3 p = position, n = normal;
    float s = aData.x, kind = aData.y, t = aData.z, phase = aData.w * 6.283;

    // The drawing on his skin stays put when the jaw opens.
    vLocal = vec3(p.x - s, p.y, p.z);

    // The jaw swings on a hinge below the ear.
    vec2 hinge = vec2(0.35, -0.28);
    p.xy = hinge + turn(p.xy - hinge, -uJaw * aMore.x);
    n.xy = turn(n.xy, -uJaw * aMore.x);

    if (kind > 1.5 && kind < 2.5) {
      // Mane and whiskers ripple from root to tip.
      float loose = t * t * aMore.y;
      p.y += loose * 0.22 * sin(uTime * 2.3 - t * 6.0 + phase);
      p.z += loose * 0.2 * cos(uTime * 1.9 - t * 5.0 + phase * 1.7);
    }
    if (kind > 6.5 || (kind > 3.5 && kind < 4.5 && s > 1.0)) {
      float swing = 0.32 * sin(uSwim + phase) - 0.55 * uDrag;
      p.xy = turn(p.xy, swing);
      n.xy = turn(n.xy, swing);
    }

    vec3 o, f, u, b;
    float j = clamp(s / ${bodyLength.toFixed(1)}, 0.0, 1.12) * 100.0;
    int i = int(min(floor(j), ${(joints - 2).toFixed(1)}));
    float k = j - float(i);
    o = mix(texelFetch(uSpine, ivec2(i, 0), 0).xyz, texelFetch(uSpine, ivec2(i + 1, 0), 0).xyz, k);
    u = mix(texelFetch(uSpine, ivec2(i, 1), 0).xyz, texelFetch(uSpine, ivec2(i + 1, 1), 0).xyz, k);
    b = mix(texelFetch(uSpine, ivec2(i, 2), 0).xyz, texelFetch(uSpine, ivec2(i + 1, 2), 0).xyz, k);
    f = cross(u, b) / max(length(u), 1e-5);
    // Everything on the skull turns with the head. The neck eases into it.
    float skull = 1.0 - smoothstep(0.0, 2.4, s);
    o = mix(o, uHead[0] - uHead[1] * s, skull);
    f = mix(f, uHead[1], skull);
    u = mix(u, uHead[2], skull);
    b = mix(b, uHead[3], skull);

    vNormal = normalize(f * n.x + u * n.y + b * n.z);
    vData = aData;
    vOpen = aMore.y;
    vec4 view = viewMatrix * vec4(o + f * p.x + u * p.y + b * p.z, 1.0);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
    #ifdef INK
      // Swell the back faces outward to leave a pen line around every shape,
      // heavier close to the reader and on the side away from the light.
      vec2 away = normalize(vNormal.xy + 1e-5);
      float weight = uLine * uFrame.w * clamp(15.0 / vDepth, 0.42, 1.6) * (1.2 - 0.45 * dot(vNormal, uKey));
      gl_Position.xy += away * max(weight, 0.8) * 2.0 / uScreen * gl_Position.w;
    #endif
  }
`;

const fragmentShader = /* glsl */ `
  ${printing}
  uniform vec3 uSkin, uBack, uBelly, uMane, uHorn, uEye, uKey, uRim;
  uniform float uStretch, uLid, uSlant, uShade;
  varying vec3 vLocal, vNormal;
  varying vec4 vData;
  varying float vOpen, vDepth;

  // A drawn line where x is near zero, gone once lines would crowd together.
  float stroke(float x, float width) {
    float px = fwidth(x);
    return (1.0 - smoothstep(width, width + px * 1.2, abs(x))) * (1.0 - smoothstep(0.16, 0.4, px));
  }
  float band(float edge, float x) { float px = fwidth(x) * 0.8 + 0.002; return smoothstep(edge - px, edge + px, x); }

  // Distance to the free edge of overlapping scales, and where across the scale this is.
  vec2 scales(vec2 p) {
    float row = floor(p.x);
    for (float k = 0.0; k < 3.0; k++) {
      float r = row - 1.0 + k;
      float y = fract(p.y + 0.5 * mod(r, 2.0)) - 0.5;
      float l = length(vec2((p.x - r) / 1.7, y / 0.6));
      if (l < 1.0) return vec2(1.0 - l, y);
    }
    return vec2(1.0, 0.0);
  }

  void main() {
    vec2 px = place();
    float mist = (1.0 - exp(-max(0.0, vDepth - 19.0) * 0.030)) * 0.92;
    float eye = 0.0;
    vec3 color;

    #ifdef INK
      color = mix(uInk, uHaze * 0.55, mist);
    #else
    float kind = floor(vData.y + 0.5), t = vData.z, id = vData.w;
    vec3 n = normalize(vNormal), base = uSkin;
    if (!gl_FrontFacing) n = -n;
    float ink = 0.0, lift = 0.0;
    float near = 1.0 - smoothstep(0.03, 0.12, fwidth(vLocal.x));

    if (kind < 0.5) {
      float angle = atan(vLocal.z, vLocal.y - 0.05), flesh = smoothstep(0.35, 0.65, id);
      // Pale below: a band along the belly, and the underside of the jaw.
      float under = mix(abs(angle) - 1.92, -0.6 - vLocal.y, smoothstep(-0.2, 0.3, vLocal.x));
      float cream = band(0.0, under) * (1.0 - step(0.5, flesh));
      base = mix(mix(uSkin, uBack, band(0.0, 0.62 - abs(angle)) * smoothstep(0.3, -0.6, vLocal.x)), uBelly, cream);
      if (vLocal.x < 0.1) {
        // Broad plates below, scales above, each with a catch of light on its lip.
        float plate = fract(-vLocal.x * uStretch * 0.95 + 0.2 * cos(angle)) - 0.5;
        ink = stroke(plate, 0.045) * cream;
        lift -= 0.16 * cream * smoothstep(0.0, 0.5, plate);
        vec2 scale = scales(vec2(-vLocal.x * uStretch * 1.3, angle * 1.6));
        float edge = 1.0 - smoothstep(0.07, 0.07 + fwidth(scale.x) * 1.3, scale.x);
        ink = max(ink, edge * (1.0 - cream) * near * 0.92);
        float glint = smoothstep(0.16, 0.2, scale.x) * smoothstep(0.42, 0.36, scale.x) * smoothstep(0.34, 0.26, abs(scale.y + 0.05));
        lift += (glint * 0.13 - 0.05 * smoothstep(0.5, 1.0, scale.x)) * (1.0 - cream) * near;
        ink = max(ink, stroke(under, 0.03)) * smoothstep(0.1, -0.5, vLocal.x);
      } else {
        base = mix(base, vec3(0.62, 0.10, 0.10), flesh);
        base *= mix(1.0, 0.3, flesh * smoothstep(2.0, 0.5, vLocal.x));
        // The edge of the gums, and wrinkles across the snarling muzzle.
        ink = stroke(id - 0.5, 0.1) * step(0.02, flesh) * step(flesh, 0.98);
        float fold = fract((vLocal.x + 0.55 * abs(vLocal.z)) * 2.8) - 0.5;
        ink = max(ink, stroke(fold, 0.07) * smoothstep(1.95, 2.15, vLocal.x) * smoothstep(3.2, 3.0, vLocal.x) * smoothstep(0.16, 0.26, vLocal.y) * smoothstep(0.42, 0.28, abs(vLocal.z)));
        // Creases fill with ink, and a heavy line runs round the eyes.
        ink = max(ink, (1.0 - smoothstep(0.1, 0.26, vOpen)) * (1.0 - flesh));
        ink = max(ink, 1.0 - band(1.16, length((vec3(vLocal.xy, abs(vLocal.z)) - vec3(1.62, 0.42, 0.57)) / vec3(0.38, 0.32, 0.32))));
        lift -= 0.22 * (1.0 - smoothstep(0.3, 0.75, vOpen));
      }
    } else if (kind < 1.5) {
      base = uHorn;
      ink = stroke(fract(t * 8.0) - 0.5, 0.035) * 0.8 * smoothstep(0.6, 0.15, t) * near;
    } else if (kind < 2.5) {
      base = vOpen > 2.0 ? uSkin : uMane; // The whiskers match his skin.
      lift = vOpen > 2.0 ? 0.0 : 0.16 * t - 0.05;
    } else if (kind < 3.5) {
      vec2 e = vec2(t, id + 0.12);
      eye = 1.0;
      base = mix(uEye, uEye * vec3(0.55, 0.15, 0.1), band(0.22, id)); // Shaded under the brow.
      base = mix(base, vec3(0.05, 0.0, 0.0), 1.0 - band(0.15, length(e)));
      base = mix(base, vec3(1.0, 0.98, 0.9), 1.0 - band(0.08, length(e - vec2(-0.2, 0.14))));
      float lid = id - uLid - uSlant * t;
      if (lid > 0.0) { base = uSkin * 0.8; eye = 0.0; ink = 1.0 - band(0.06, lid); }
    } else if (kind < 4.5) {
      base = vec3(0.97, 0.94, 0.84);
      lift = 0.12;
    } else if (kind < 5.5) {
      base = vec3(0.80, 0.22, 0.20);
      ink = stroke(vLocal.z, 0.02);
    } else base = mix(uSkin, uBack, 0.35);

    if (eye > 0.5) color = base;
    else {
      // Four flat tones, with printed dots where dark turns to light.
      float rough = (noise(px * 0.05) - 0.5) * 0.05;
      float key = dot(n, uKey) * 0.5 + 0.5 + lift + rough + uFlash * 0.16;
      vec3 dark = base * vec3(0.16, 0.30, 0.36), mid = base * vec3(0.66, 0.78, 0.80);
      color = mix(dark, mid, key > 0.52 ? 1.0 : dots(px, smoothstep(0.24, 0.52, key) * 0.9));
      color = mix(color, base, band(0.666, key));
      color = mix(color, mix(base, vec3(1.0, 1.0, 0.9), 0.45), band(0.905, key));
      // A hard rim from the moon behind him.
      float rim = dot(n, uRim) * (1.0 - max(0.0, n.z)) + 0.10 * uRage + rough + 0.12 * uFlash;
      color = mix(color, mix(uGlow, vec3(1.0, 0.97, 0.85), 0.35), smoothstep(0.50, 0.53, rim));
      color = mix(color, uInk, ink * 0.92);
    }
    color = mix(color, uHaze, mist * 0.88 * (1.0 - 0.8 * eye));
    #endif

    // The words sit on the left, so he falls into shadow there. His eyes still burn.
    color = mix(color, night, uShade * (1.0 - smoothstep(0.24, 0.60, px.x / uFull.x)) * (1.0 - eye));
    gl_FragColor = vec4(print(color, px), 1.0);
  }
`;

function shape({ position, normal, data, more, index }: Model) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("aData", new BufferAttribute(data, 4));
  geometry.setAttribute("aMore", new BufferAttribute(more, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

let geometry: BufferGeometry | undefined;

/** One dragon. Set the joints and head each frame, then call `update`. */
export class Beast {
  readonly mesh: Mesh;
  readonly uniforms: Record<string, IUniform>;
  readonly head = { origin: new Vector3(), forward: new Vector3(1, 0, 0), up: new Vector3(0, 1, 0), side: new Vector3(0, 0, 1) };
  private readonly spine = new Float32Array(joints * 3 * 4);
  private readonly texture: DataTexture;
  private readonly materials: ShaderMaterial[];

  /** `air` holds the light and colours he shares with the sky. */
  constructor(model: Model, air: Record<string, IUniform>) {
    this.texture = new DataTexture(this.spine, joints, 3, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    this.uniforms = {
      ...air,
      uSpine: { value: this.texture },
      uHead: { value: [this.head.origin, this.head.forward, this.head.up, this.head.side] },
      uTime: { value: 0 }, uJaw: { value: 0.05 }, uDrag: { value: 0 }, uSwim: { value: 0 },
      uStretch: { value: 1.6 }, uLid: { value: 9 }, uSlant: { value: 0 }, uShade: { value: 0 }, uLine: { value: 4.2 },
      uKey: { value: new Vector3(-0.45, 0.72, 0.62).normalize() }, uRim: { value: new Vector3(0.78, 0.52, -0.18).normalize() },
      uEye: { value: tint("#FF3A1C") },
      ...Object.fromEntries(Object.entries(paints).map(([name, hex]) => [name, { value: tint(hex) }])),
    };
    // Every dragon on the page shares one mesh.
    geometry ??= shape(model);
    const paint = new ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.uniforms });
    const line = new ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.uniforms, side: BackSide, defines: { INK: 1 } });
    this.materials = [paint, line];
    this.mesh = new Mesh(geometry, paint);
    this.mesh.add(new Mesh(geometry, line));
    this.mesh.traverse((part) => { part.frustumCulled = false; });
  }

  /** Joint 0 is the neck and joint 100 the end of the tail. */
  setJoint(i: number, origin: Vector3, up: Vector3, side: Vector3) {
    [origin, up, side].forEach((v, row) => v.toArray(this.spine, (row * joints + i) * 4));
  }

  set(name: string, value: number) {
    this.uniforms[name].value = value;
  }

  update() {
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
    this.materials.forEach((m) => m.dispose());
  }
}
