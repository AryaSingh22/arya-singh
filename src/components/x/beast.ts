import { BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, FloatType, Mesh, NearestFilter, RGBAFormat, ShaderMaterial, Texture, Vector2, Vector3 } from "three";
import { bodyLength, type Model } from "./sculpt";

export const joints = 112;

export type Coat = { skin: string; belly: string; mane: string; horn: string; eye: string; ink: string; light: string };

/** The one in the hero is lit like day. The storm dragon has the same colours after dark. */
export const coats: Record<"jade" | "storm", Coat> = {
  jade: { skin: "#3fb56a", belly: "#f6e3a8", mane: "#17715a", horn: "#b9854f", eye: "#ff2a1a", ink: "#04120e", light: "#c8ffb0" },
  storm: { skin: "#23764e", belly: "#b3a878", mane: "#0f4a42", horn: "#80603f", eye: "#ff2414", ink: "#020807", light: "#9df5c4" },
};

const vertexShader = /* glsl */ `
  uniform sampler2D uSpine;
  uniform vec3 uHead[4]; // origin, forward, up, side
  uniform float uTime, uJaw, uDrag, uSwim;
  attribute vec4 aData;
  attribute vec2 aMore;
  varying vec3 vLocal, vNormal, vWorld;
  varying vec4 vData;
  varying float vOpen, vDepth;
  #ifdef INK
  uniform vec2 uScreen;
  uniform vec3 uMoon;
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
    float j = clamp(s / ${bodyLength.toFixed(1)}, 0.0, 1.12) * ${(100).toFixed(1)};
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

    vec3 world = o + f * p.x + u * p.y + b * p.z;
    vNormal = normalize(f * n.x + u * n.y + b * n.z);
    vData = aData;
    vOpen = aMore.y;
    vec4 wp = modelMatrix * vec4(world, 1.0);
    vWorld = wp.xyz;
    vec4 view = viewMatrix * wp;
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
    #ifdef INK
      // Swell the back faces outward to leave a line around him, heavier on the side away from the light.
      vec2 away = normalize((viewMatrix * modelMatrix * vec4(vNormal, 0.0)).xy + 1e-5);
      float unit = projectionMatrix[1][1] * length(u) * length(modelMatrix[1].xyz) * uScreen.y * 0.5 / gl_Position.w;
      float weight = clamp(0.05 * unit * (1.25 - 0.55 * dot(vNormal, uMoon)), 0.9, 7.0);
      if (kind > 1.5 && kind < 4.5) weight *= 0.7;
      gl_Position.xy += away * weight * 2.0 / uScreen * gl_Position.w;
    #endif
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uSkin, uBelly, uMane, uHorn, uEye, uInk, uLight, uMoon, uHaze;
  uniform float uTime, uRage, uFlash, uJaw, uFlat, uVeil;
  uniform sampler2D uClouds, uCloudDepth;
  uniform vec2 uScreen;
  varying vec3 vLocal, vNormal, vWorld;
  varying vec4 vData;
  varying float vOpen, vDepth;

  // A drawn line where x is near zero: never thinner than a pixel, and gone once lines would crowd together.
  float stroke(float x, float width) {
    float px = fwidth(x);
    return (1.0 - smoothstep(width, width + px * 1.2, abs(x))) * (1.0 - smoothstep(0.12, 0.3, px));
  }
  float band(float edge, float x) { float px = fwidth(x) * 0.8 + 0.002; return smoothstep(edge - px, edge + px, x); }

  // Distance to the free edge of overlapping scales.
  float scaleEdge(vec2 p) {
    float row = floor(p.x);
    for (float k = 0.0; k < 3.0; k++) {
      float r = row - 1.0 + k;
      float y = fract(p.y + 0.5 * mod(r, 2.0)) - 0.5;
      float l = length(vec2((p.x - r) / 1.7, y / 0.6));
      if (l < 1.0) return 1.0 - l;
    }
    return 1.0;
  }

  void main() {
    float kind = floor(vData.y + 0.5), t = vData.z, id = vData.w;
    float eye = kind > 2.5 && kind < 3.5 ? 1.0 : 0.0; // His eyes burn through haze and cloud.
    vec3 lit;

    #ifdef INK
      lit = uInk;
      eye = 0.0;
    #else
    vec3 view = uFlat > 0.5 ? vec3(0.0, 0.0, 1.0) : normalize(cameraPosition - vWorld);
    vec3 n = normalize(vNormal);
    float facing = max(0.0, dot(n, view));

    // Flat colour in three steps, as if painted on a cel.
    float key = dot(n, uMoon) * 0.5 + 0.5;
    vec3 color = uSkin;
    float ink = 0.0, sheen = 1.0;

    if (kind < 0.5 || kind > 6.5) {
      float angle = atan(vLocal.z, vLocal.y - 0.05);
      bool body = kind < 0.5 && vLocal.x < 0.1;
      if (kind < 0.5) {
        float flesh = smoothstep(0.35, 0.65, id);
        // Pale below: a band along the belly, and the underside of the jaw.
        float under = mix(abs(angle) - 2.02, -0.6 - vLocal.y, smoothstep(-0.2, 0.3, vLocal.x));
        float cream = band(0.0, under) * (1.0 - step(0.5, flesh));
        color = mix(uSkin, uBelly, cream);
        if (body) {
          // Broad plates below, a scatter of drawn scales above.
          float plate = fract(-vLocal.x * 1.25 + 0.16 * cos(angle)) - 0.5;
          float lines = stroke(plate, 0.035) * cream;
          float edge = scaleEdge(vec2(-vLocal.x * 1.55, angle * 1.9));
          float drawn = (1.0 - smoothstep(0.05, 0.05 + fwidth(edge) * 1.3, edge)) * (1.0 - smoothstep(0.1, 0.35, fwidth(vLocal.x) * 1.55));
          lines = max(lines, drawn * 0.5 * (1.0 - cream) * (1.0 - 0.75 * band(0.8, key)));
          ink = max(lines, stroke(under, 0.02)) * smoothstep(0.1, -0.5, vLocal.x);
          // Each plate and scale is slightly rounded.
          key -= 0.12 * cream * smoothstep(0.1, 0.5, plate);
        } else {
          color = mix(color, vec3(0.5, 0.06, 0.09), flesh);
          sheen = 1.0 - flesh;
          ink = max(stroke(id - 0.5, 0.1) * step(0.02, flesh) * step(flesh, 0.98), stroke(under, 0.012) * (1.0 - flesh));
          // Wrinkles across the snarling muzzle.
          float fold = fract((vLocal.x + 0.5 * abs(vLocal.z)) * 3.2) - 0.5;
          float where = smoothstep(2.0, 2.15, vLocal.x) * smoothstep(3.2, 3.05, vLocal.x) * smoothstep(0.12, 0.2, vLocal.y) * smoothstep(0.4, 0.3, abs(vLocal.z));
          ink = max(ink, stroke(fold, 0.045) * where * 0.8);
          // Creases fill with ink.
          ink = max(ink, 0.85 * (1.0 - smoothstep(0.1, 0.3, vOpen)) * (1.0 - flesh));
          // A heavy black line round the eyes.
          ink = max(ink, 1.0 - band(1.14, length((vec3(vLocal.xy, abs(vLocal.z)) - vec3(1.62, 0.42, 0.57)) / vec3(0.38, 0.32, 0.32))));
          sheen *= smoothstep(0.5, 0.9, vOpen);
          key -= 0.3 * (1.0 - smoothstep(0.3, 0.8, vOpen));
          color *= mix(1.0, 0.35, flesh * smoothstep(2.0, 0.6, vLocal.x));
        }
      }
    } else if (kind < 1.5) {
      color = uHorn;
      ink = stroke(fract(t * 9.0) - 0.5, 0.03) * 0.35 * smoothstep(0.5, 0.1, t);
    } else if (kind < 2.5) {
      color = vOpen > 2.0 ? uSkin : uMane; // The whiskers match his skin.
      key += 0.12 * t;
    } else if (kind < 3.5) {
      vec2 e = vec2(t, id + 0.12);
      float r = length(e);
      color = mix(uEye, uEye * vec3(0.55, 0.2, 0.3), band(0.2, id)); // Shaded under the brow.
      color = mix(color, vec3(0.04, 0.0, 0.0), 1.0 - band(0.17, r));
      color = mix(color, vec3(1.0, 0.92, 0.8), 1.0 - band(0.08, length(e - vec2(-0.2, 0.14))));
    } else if (kind < 4.5) {
      color = mix(uBelly, vec3(1.0, 0.98, 0.9), 0.6);
      key += 0.18;
      sheen = 0.0;
    } else if (kind < 5.5) {
      color = vec3(0.78, 0.2, 0.22);
      ink = stroke(vLocal.z, 0.012) * 0.7;
      sheen = 0.0;
    } else {
      color = uSkin * 0.92;
      key -= 0.05;
    }

    vec3 shade = color * vec3(0.34, 0.5, 0.52);
    lit = mix(shade * 0.62, shade, band(0.2, key));
    lit = mix(lit, color, band(0.47, key));
    lit = mix(lit, mix(color, uLight, 0.42), band(0.87, key) * sheen);
    // A hard rim of moonlight, turning gold when he is furious.
    vec3 rim = mix(uLight, vec3(1.0, 0.78, 0.25), uRage);
    lit = mix(lit, rim, band(0.78 + 0.06 * uRage, 1.0 - facing) * band(0.55, key) * (0.3 + 0.5 * uRage) * (1.0 - uFlat * 0.5) * sheen);
    lit += color * uFlash * 0.7 * band(0.4, key);
    lit = mix(lit, uInk, ink);
    lit = mix(lit, color * (1.0 + 0.35 * uRage), eye);
    #endif

    float alpha = 1.0;
    if (uFlat < 0.5) {
      // Distance fades him into the haze, and thick cloud closes over him.
      vec2 at = gl_FragCoord.xy / uScreen;
      float haze = 1.0 - exp(-max(0.0, vDepth - 16.0) * 0.0085);
      lit = mix(lit, uHaze, haze * 0.86 * (1.0 - 0.8 * eye));
      float cloud = texture2D(uCloudDepth, at).r;
      float cover = texture2D(uClouds, at).a * smoothstep(cloud * 0.72, cloud * 1.12, vDepth);
      alpha = (1.0 - cover * (1.0 - 0.6 * eye)) * smoothstep(0.7, 2.2, vDepth);
      // The far side from the moon, where the headline sits, falls into shadow.
      // Up close, only his eyes stay bright there.
      float dark = mix(0.3, 0.5, smoothstep(12.0, 17.0, vDepth));
      lit *= mix(1.0, mix(dark, 1.0, smoothstep(0.24, 0.64, at.x)), 1.0 - 0.75 * eye);
      // The timeline caption sits low on the page, so he darkens toward the clouds as well.
      lit *= mix(mix(0.42, 1.0, smoothstep(0.14, 0.46, at.y)), 1.0, eye);
      lit *= 1.0 - 0.6 * uVeil;
      alpha *= 1.0 - 0.6 * uVeil;
    }
    gl_FragColor = vec4(lit, alpha);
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

/** One dragon. Set the joints and head each frame, then call `update`. */
export class Beast {
  readonly mesh: Mesh;
  readonly material: ShaderMaterial;
  private readonly outline: ShaderMaterial;
  readonly head = { origin: new Vector3(), forward: new Vector3(1, 0, 0), up: new Vector3(0, 1, 0), side: new Vector3(0, 0, 1) };
  private readonly spine = new Float32Array(joints * 3 * 4);
  private readonly texture: DataTexture;

  constructor(coat: Coat, model: Model, flat = false) {
    this.texture = new DataTexture(this.spine, joints, 3, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    // Colours are converted in the shader, so keep the authored values.
    const tint = (hex: string) => new Color().setStyle(hex, "srgb-linear");
    const uniforms = {
      uSpine: { value: this.texture },
      uHead: { value: [this.head.origin, this.head.forward, this.head.up, this.head.side] },
      uTime: { value: 0 }, uJaw: { value: 0.05 }, uDrag: { value: 0 }, uSwim: { value: 0 },
      uRage: { value: 0 }, uFlash: { value: 0 }, uVeil: { value: 0 },
      uFlat: { value: flat ? 1 : 0 },
      uMoon: { value: new Vector3(0.42, 0.74, flat ? 0.52 : 0.4).normalize() },
      uHaze: { value: tint("#0d2421") },
      uClouds: { value: null as Texture | null }, uCloudDepth: { value: null as Texture | null },
      uScreen: { value: new Vector2(1, 1) },
      uSkin: { value: tint(coat.skin) }, uBelly: { value: tint(coat.belly) }, uMane: { value: tint(coat.mane) },
      uHorn: { value: tint(coat.horn) }, uEye: { value: tint(coat.eye) }, uInk: { value: tint(coat.ink) }, uLight: { value: tint(coat.light) },
    };
    this.material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: !flat });
    this.outline = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: !flat, side: BackSide, defines: { INK: 1 } });
    this.mesh = new Mesh(shape(model), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.onBeforeRender = (renderer) => { renderer.getDrawingBufferSize(uniforms.uScreen.value); };
    const line = new Mesh(this.mesh.geometry, this.outline);
    line.frustumCulled = false;
    line.renderOrder = 1;
    this.mesh.add(line);
  }

  /** Joint 0 is the neck and joint 100 the end of the tail. Up and side carry the scale. */
  setJoint(i: number, origin: Vector3, up: Vector3, side: Vector3, scale = 1) {
    [origin, up, side].forEach((v, row) => {
      const at = (row * joints + i) * 4, k = row ? scale : 1;
      this.spine[at] = v.x * k;
      this.spine[at + 1] = v.y * k;
      this.spine[at + 2] = v.z * k;
    });
  }

  set(name: string, value: number) {
    this.material.uniforms[name].value = value;
  }

  update() {
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
    this.material.dispose();
    this.outline.dispose();
    this.mesh.geometry.dispose();
  }
}
