import {
  AddEquation, ConstantAlphaFactor, CustomBlending, Data3DTexture, HalfFloatType, LinearFilter, Mesh,
  OneMinusConstantAlphaFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RepeatWrapping,
  RGFormat, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { Beast, coats, joints } from "./beast";
import { bodyLength, type Model } from "./sculpt";
import { vapourSize } from "./vapour";

/* ---------- Sky ---------- */

const quad = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
`;

// Real volume: each ray walks through a sea of cloud with towers on the horizon,
// lit from behind by the moon, by lightning, and by the dragon's golden glow when he is furious.
const cloudShader = /* glsl */ `
  varying vec2 vUv;
  layout(location = 1) out vec4 outDepth;
  uniform highp sampler3D uNoise;
  uniform vec3 uBolt, uEmber;
  uniform vec2 uMoonAt;
  uniform float uAspect, uTime, uFlash, uRage, uGrain, uZoom;

  const float lens = 0.8284; // twice the tangent of half the field of view
  const float tilt = 0.10;   // drops the horizon below the middle of the screen

  float tower(vec2 xz, float far) {
    float n = texture(uNoise, vec3(xz.x * 0.0036, 0.37, xz.y * 0.0036)).r;
    return smoothstep(0.42, 0.78, n) * smoothstep(45.0, 190.0, far) * (0.35 + 0.65 * smoothstep(0.1, 0.55, abs(xz.x) / far));
  }
  float density(vec3 p, bool fine) {
    float far = length(p.xz);
    vec3 q = p + vec3(uTime * 1.5, 0.0, uTime * 0.55);
    float top = -11.0 + 50.0 * tower(q.xz, far) + 3.0 * sin(q.x * 0.045) * sin(q.z * 0.038);
    float room = clamp((top - p.y) / 13.0, 0.0, 1.0);
    if (room <= 0.0) return 0.0;
    float n = texture(uNoise, q * 0.0125).r * 0.68 + texture(uNoise, q * 0.031 + 0.3).r * 0.32;
    float d = n - (1.0 - room) * 0.78 - 0.16;
    if (d <= 0.0) return 0.0;
    if (fine) d -= (1.0 - texture(uNoise, q * 0.085 + vec3(0.0, -uTime * 0.008, 0.0)).g) * 0.17 * smoothstep(0.32, 0.0, d);
    return clamp(d * 4.6, 0.0, 1.0);
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec3 dir = normalize(vec3(p * lens / uZoom, -1.0) + vec3(0.0, tilt, 0.0));
    vec3 moon = normalize(vec3(uMoonAt * lens, -1.0) + vec3(0.0, tilt, 0.0));
    float toward = max(0.0, dot(dir, moon));
    // Light passing through toward the reader is what makes a silver lining.
    float phase = 0.10 + 0.75 * pow(toward, 9.0) + 2.4 * pow(toward, 60.0);

    vec3 color = vec3(0.0);
    float clear = 1.0, depth = 0.0, weight = 0.0;
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * uGrain, vec2(0.06711056, 0.00583715))));
    float t = 9.0 * (1.0 + 0.098 * jitter);
    for (int i = 0; i < 40; i++) {
      vec3 at = dir * t;
      float step = t * 0.098;
      if (at.y > 46.0 && dir.y > 0.0) break;
      float d = density(at, true);
      if (d > 0.004) {
        float shade = density(at + moon * 5.0, false) * 5.0 + density(at + moon * 14.0, false) * 11.0;
        float through = exp(-shade * 0.24) + 0.18 * exp(-shade * 0.05);
        float height = clamp((at.y + 24.0) / 46.0, 0.0, 1.0);
        vec3 light = vec3(0.62, 0.86, 0.76) * through * phase * 0.34;
        light += mix(vec3(0.0010, 0.0030, 0.0034), vec3(0.0058, 0.0165, 0.0165), height) * (0.35 + 0.65 * exp(-shade * 0.10));
        vec3 b = at - uBolt;
        light += vec3(0.50, 0.72, 0.86) * uFlash * exp(-dot(b, b) * 0.0007) * (0.35 + 0.65 * d);
        vec3 e = at - uEmber;
        light += vec3(1.0, 0.62, 0.14) * uRage * 0.22 * exp(-dot(e, e) * 0.0045);
        // Air between here and the cloud.
        light = mix(vec3(0.0032, 0.0098, 0.0098), light, exp(-t * 0.0036));
        float solid = 1.0 - exp(-d * step * 0.30);
        color += light * solid * clear;
        depth += t * solid * clear;
        weight += solid * clear;
        clear *= 1.0 - solid;
        if (clear < 0.02) break;
      }
      t += step;
    }
    gl_FragColor = vec4(color, 1.0 - clear);
    outDepth = vec4(weight > 0.0 ? depth / weight : 400.0, 0.0, 0.0, 1.0);
  }
`;

const skyShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uClouds;
  uniform vec2 uMoonAt;
  uniform float uAspect, uMoonSize, uMoonlit, uOpen, uTime, uFlash;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    // A small blur hides the grain of the smaller cloud picture.
    vec2 texel = 0.8 / vec2(textureSize(uClouds, 0));
    vec4 cloud = 0.25 * (texture2D(uClouds, vUv + texel) + texture2D(uClouds, vUv - texel)
      + texture2D(uClouds, vUv + texel * vec2(1, -1)) + texture2D(uClouds, vUv + texel * vec2(-1, 1)));
    vec3 sky = mix(vec3(0.0022, 0.0062, 0.0062), vec3(0.0009, 0.0021, 0.0028), smoothstep(-0.4, 0.5, p.y));
    vec2 m = (p - uMoonAt) / uMoonSize;
    float r = length(m);
    sky += vec3(0.020, 0.048, 0.041) * exp(-r * 1.15) + vec3(0.05, 0.10, 0.084) * exp(-r * r * 0.9) * 0.6;

    float edge = fwidth(r) * 1.2;
    float disc = smoothstep(1.0 + edge, 1.0 - edge, r);
    float sphere = sqrt(max(0.0, 1.0 - r * r));
    float maria = smoothstep(0.42, 0.68, noise(m * 1.9 + 3.1) * 0.62 + noise(m * 4.7) * 0.28 + noise(m * 11.0) * 0.1);
    vec3 moon = mix(vec3(0.56, 0.68, 0.60), vec3(0.25, 0.36, 0.32), maria) * (0.5 + 0.5 * sphere) * (0.72 + 0.28 * dot(m, vec2(0.5, 0.7)));
    // It only shines behind the hero dragon. Further down the page, where text
    // passes over it, it goes into eclipse.
    sky += vec3(0.10, 0.20, 0.17) * exp(-abs(r - 1.0) * 16.0) * (1.0 - uMoonlit);
    sky = mix(sky, moon * mix(0.035, 0.56, uMoonlit), disc);

    vec2 g = gl_FragCoord.xy / 46.0;
    vec2 cell = floor(g);
    float pick = hash(cell);
    vec2 at = 0.2 + 0.6 * vec2(hash(cell + 3.1), hash(cell + 7.7));
    float star = smoothstep(0.045, 0.0, length(fract(g) - at)) * step(0.86, pick) * (1.0 - disc);
    sky += vec3(0.7, 0.9, 0.84) * star * (0.35 + 0.3 * sin(uTime * 1.3 + pick * 90.0)) * smoothstep(-0.1, 0.3, p.y) * smoothstep(-0.05, 0.25, p.x);

    vec3 c = sky * (1.0 - cloud.a) + cloud.rgb;
    c *= mix(0.34, 1.0, uOpen);
    c = pow(1.0 - exp(-c * 1.5), vec3(1.0 / 2.2));
    c += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 120.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

/* ---------- Moods ---------- */

// Places are in half-screens from the centre, with depth in neck-widths.
type Stop = {
  x: number; y: number; z: number;
  speed: number; rage?: number; wave?: number; jaw?: number; look?: number;
  /** A longer lens for the close-up. */
  zoom?: number;
  /** Hang here for this many seconds. */
  hold?: number;
};
export type Mood = "chill" | "distant" | "furious" | "hunt";

// Each run enters on side `m` and leaves on the other, ready for the next one.
const runs: Record<Mood, (m: number) => Stop[]> = {
  chill: (m) => [
    { x: 1.75 * m, y: -0.3, z: 42, speed: 50 },
    { x: 1.2 * m, y: -0.56, z: 34, speed: 11, wave: 1.2 },
    { x: 0.5 * m, y: -0.8, z: 27, speed: 7.5, wave: 1.3, look: 0.35 },
    { x: -0.2 * m, y: -0.6, z: 24, speed: 6.5, wave: 1.3, look: 0.45 },
    { x: -0.85 * m, y: -0.78, z: 28, speed: 8, wave: 1.3, look: 0.2 },
    { x: -1.75 * m, y: -0.25, z: 40, speed: 13, wave: 1 },
  ],
  distant: (m) => [
    { x: 1.5 * m, y: 0.5, z: 95, speed: 60 },
    { x: 0.95 * m, y: 0.42, z: 120, speed: 17, wave: 2.4 },
    { x: 0.35 * m, y: 0.66, z: 145, speed: 13, wave: 2.6 },
    { x: -0.3 * m, y: 0.5, z: 150, speed: 13, wave: 2.6 },
    { x: -0.8 * m, y: 0.7, z: 125, speed: 16, wave: 2.4 },
    { x: -1.6 * m, y: 0.5, z: 90, speed: 26, wave: 1.6 },
  ],
  furious: (m) => [
    { x: 1.8 * m, y: 0.4, z: 44, speed: 60, rage: 0.6 },
    { x: 0.8 * m, y: -0.15, z: 28, speed: 46, rage: 1, wave: 0.7, jaw: 0.3 },
    { x: -0.5 * m, y: -0.78, z: 21, speed: 40, rage: 1, wave: 0.6, jaw: 0.45, look: 0.3 },
    { x: -1.05 * m, y: 0.05, z: 30, speed: 44, rage: 1, wave: 0.7, jaw: 0.2 },
    { x: -0.1 * m, y: 0.78, z: 40, speed: 50, rage: 1, wave: 0.8 },
    { x: 0.95 * m, y: 0.2, z: 32, speed: 44, rage: 1, wave: 0.7, jaw: 0.3 },
    { x: 0.25 * m, y: -0.72, z: 18, speed: 38, rage: 1, wave: 0.5, jaw: 0.5, look: 0.35 },
    { x: -1.2 * m, y: -0.5, z: 17, speed: 48, rage: 0.9, wave: 0.4 },
    { x: -2.4 * m, y: 0.1, z: 30, speed: 50, rage: 0.3 },
  ],
  hunt: (m) => [
    { x: 1.4 * m, y: 0.75, z: 110, speed: 60 },
    { x: 0.7 * m, y: 0.62, z: 140, speed: 22, wave: 2.2 },
    { x: 0.12 * m, y: 0.3, z: 118, speed: 20, wave: 1.8, rage: 0.15, look: 0.5 },
    { x: -0.04 * m, y: 0.1, z: 76, speed: 27, wave: 1.3, rage: 0.45, look: 0.9 },
    { x: 0, y: 0.02, z: 40, speed: 27, wave: 0.7, rage: 0.7, look: 1, jaw: 0.1 },
    { x: 0, y: -0.02, z: 20, speed: 13, wave: 0.2, rage: 0.9, look: 1, jaw: 0.1, zoom: 1.2 },
    { x: 0, y: 0.26, z: 9.6, speed: 2.6, wave: 0, rage: 1, look: 1, jaw: 0.56, zoom: 1.5, hold: 1.9 },
    { x: -0.95 * m, y: 0.2, z: 7, speed: 24, wave: 0, rage: 1, look: 0.3, jaw: 0.4, zoom: 1.3 },
    { x: -3.2 * m, y: 0.5, z: 10, speed: 46, wave: 0, rage: 0.7 },
    { x: -2.6 * m, y: 0.4, z: 40, speed: 60, rage: 0.1 },
  ],
};

const order: Mood[] = ["chill", "hunt", "distant", "furious", "chill", "distant", "furious", "hunt"];
const tan = Math.tan((45 * Math.PI) / 360);
const gap = 0.3; // spacing of the recorded path
const up = new Vector3(0, 1, 0);

type Knot = Required<Stop> & { at: Vector3 };

/**
 * Flies the dragon. The head follows a curve through the stops at whatever speed
 * the mood asks for, and the body swims through exactly where the head has been.
 */
class Pilot {
  rage = 0; jaw = 0.05; look = 0; speed = 8; zoom = 1; hold = 0;
  private knots: Knot[] = [];
  private t = 0;
  private phase = 0;
  private turn = 0;
  private side = 1;
  private ahead = 0; // recorded path in front of the nose
  private readonly path: { p: Vector3; knot: Knot }[] = [];
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly c = new Vector3();

  constructor(private aspect: () => number, private calm: () => boolean) {}

  private next() {
    let mood = order[this.turn++ % order.length];
    // While someone is reading he keeps his distance.
    if (mood === "hunt" && this.calm()) mood = "distant";
    const aspect = this.aspect(), portrait = aspect < 1;
    for (const stop of runs[mood](this.side)) {
      const full = { rage: 0, wave: 1, jaw: 0.05, look: 0, zoom: 1, hold: 0, ...stop };
      const z = stop.z < 60 && portrait ? stop.z * 1.45 : stop.z;
      const jitter = stop.hold || stop.z < 20 ? 0 : (Math.random() - 0.5) * 0.12;
      // A tall screen is narrow, so give him room to leave it completely.
      const wide = Math.max(aspect, Math.abs(stop.x) > 1.3 ? 1 : 0);
      // In the close-up he looms between the headline and the hero dragon.
      const x = stop.hold && !portrait ? -0.1 : stop.x;
      this.knots.push({ ...full, at: new Vector3(x * z * tan * wide, (stop.y + jitter) * z * tan, -z) });
    }
    this.side = -this.side;
  }

  private curve(t: number, target: Vector3) {
    const [a, b, c, d] = this.knots;
    for (const k of ["x", "y", "z"] as const) {
      const p = a.at[k], q = b.at[k], r = c.at[k], s = d.at[k];
      target[k] = q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
    }
    return target;
  }

  // Record a little more of the path, with the swimming wave folded in.
  private extend() {
    while (this.knots.length < 5) this.next();
    const last = this.path[this.path.length - 1]?.p;
    for (let guard = 0; guard < 400; guard++) {
      this.curve(this.t, this.a);
      this.curve(Math.min(1, this.t + 0.002), this.b).sub(this.a);
      const pace = Math.max(this.b.length() / 0.002, 1e-3);
      const step = 0.09 / pace;
      this.t += step;
      this.phase += 0.09 * 0.4;
      const [, from, to] = this.knots, f = Math.min(1, this.t);
      const wave = from.wave + (to.wave - from.wave) * f;
      this.b.normalize();
      this.c.copy(up).addScaledVector(this.b, -this.b.y).normalize();
      this.a.addScaledVector(this.c, Math.sin(this.phase) * wave);
      this.c.cross(this.b);
      this.a.addScaledVector(this.c, Math.cos(this.phase * 0.83) * wave * 0.7);
      const knot = to;
      if (this.t >= 1) {
        this.t = 0;
        this.knots.shift();
      }
      if (!last || last.distanceTo(this.a) >= gap) {
        this.path.push({ p: this.a.clone(), knot });
        if (this.path.length > 620) this.path.splice(0, 200);
        return;
      }
    }
  }

  advance(dt: number) {
    while (this.path.length < 220 || this.ahead < 12 * gap) {
      this.extend();
      this.ahead += gap;
      if (this.path.length <= 200) this.ahead = 0;
    }
    const goal = this.path[Math.max(0, this.path.length - 1 - Math.floor(this.ahead / gap))].knot;
    const nose = this.behind(0, this.a);
    if (goal.hold && this.hold <= 0 && nose.distanceTo(goal.at) < 1.1) {
      this.hold = goal.hold;
      goal.hold = 0;
    }
    const held = this.hold > 0;
    if (held) this.hold -= dt;
    const ease = (tau: number) => 1 - Math.exp(-dt / tau);
    this.speed += ((held ? 0.25 : goal.speed) - this.speed) * ease(held ? 0.12 : 0.4);
    this.rage += (goal.rage - this.rage) * ease(0.45);
    this.jaw += (goal.jaw - this.jaw) * ease(held ? 0.14 : 0.3);
    this.look += (goal.look - this.look) * ease(0.35);
    this.zoom += (goal.zoom - this.zoom) * ease(0.5);
    this.ahead -= this.speed * dt;
  }

  /** A point on the path this far behind the nose. */
  behind(distance: number, target: Vector3) {
    const u = this.path.length - 1 - (this.ahead + distance) / gap;
    const i = Math.min(this.path.length - 2, Math.max(0, Math.floor(u)));
    return target.lerpVectors(this.path[i].p, this.path[i + 1].p, Math.min(1, Math.max(0, u - i)));
  }
}

/* ---------- Scene ---------- */

export type Storm = { ready: Promise<void>; stop: () => void };

/** Both 0 while reading the middle of the page. */
export type Place = { hero: number; contact: number };

/** Runs the sky and the dragon, and keeps them out of the way of the text. */
export function storm(canvas: HTMLCanvasElement, model: Model, noise: Uint8Array, place: () => Place): Storm {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.autoClear = false;
  const camera = new PerspectiveCamera(45, 1, 0.4, 420);
  const flatCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // Colour, and how far away it is.
  const clouds = new WebGLRenderTarget(2, 2, { count: 2, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
  const vapour = new Data3DTexture(noise, vapourSize, vapourSize, vapourSize);
  vapour.format = RGFormat;
  vapour.minFilter = vapour.magFilter = LinearFilter;
  vapour.wrapS = vapour.wrapT = vapour.wrapR = RepeatWrapping;
  vapour.unpackAlignment = 1;
  vapour.needsUpdate = true;
  const shared = {
    uTime: { value: 0 }, uAspect: { value: 1 }, uFlash: { value: 0 }, uRage: { value: 0 },
    uMoonAt: { value: new Vector2() }, uMoonSize: { value: 0.2 }, uBolt: { value: new Vector3() }, uEmber: { value: new Vector3(0, 0, 90) },
    uOpen: { value: 1 }, uMoonlit: { value: 1 }, uClouds: { value: clouds.textures[0] }, uNoise: { value: vapour }, uGrain: { value: 0 }, uZoom: { value: 1 },
  };
  const plane = new PlaneGeometry(2, 2);
  const make = (fragmentShader: string) =>
    new ShaderMaterial({ vertexShader: quad, fragmentShader, uniforms: shared, depthTest: false, depthWrite: false });
  const cloudMaterial = make(cloudShader), skyMaterial = make(skyShader);
  // Each pass starts its rays a little differently and is blended into the last few,
  // which hides the steps for a fraction of the cost of taking more of them.
  cloudMaterial.transparent = true;
  cloudMaterial.blending = CustomBlending;
  cloudMaterial.blendEquation = AddEquation;
  cloudMaterial.blendSrc = cloudMaterial.blendSrcAlpha = ConstantAlphaFactor;
  cloudMaterial.blendDst = cloudMaterial.blendDstAlpha = OneMinusConstantAlphaFactor;
  const cloudScene = new Scene(), skyScene = new Scene(), scene = new Scene();
  const layer = (material: ShaderMaterial) => {
    const mesh = new Mesh(plane, material);
    mesh.frustumCulled = false;
    return mesh;
  };
  cloudScene.add(layer(cloudMaterial));
  skyScene.add(layer(skyMaterial));

  const beast = new Beast(coats.storm, model);
  beast.material.uniforms.uClouds.value = clouds.textures[0];
  beast.material.uniforms.uCloudDepth.value = clouds.textures[1];
  scene.add(beast.mesh);

  let aspect = 1, settle = 1;
  const pilot = new Pilot(() => aspect, () => Math.max(place().hero, place().contact) < 0.4);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(beast.material.uniforms.uScreen.value);
    settle = 1;
    const small = Math.min(0.5, 560 / Math.max(w, h));
    clouds.setSize(Math.round(w * small), Math.round(h * small));
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    shared.uAspect.value = aspect;
    // Behind the hero dragon on wide screens, up in the corner on phones.
    const wide = w >= 768;
    shared.uMoonAt.value.set(wide ? (Math.min(w, 1152) * 0.262) / h : aspect * 0.3, wide ? 0.5 - Math.min(0.4, 296 / h) : 0.36);
    shared.uMoonSize.value = wide ? Math.min(0.27, 196 / h) : 0.075;
  }

  const p = new Vector3(), q = new Vector3(), back = new Vector3(), lift = new Vector3(), side = new Vector3();
  const bend = new Vector3(), aim = new Vector3();
  let time = 0, swim = 0, skyTime = 0;

  function pose() {
    const { head } = beast;
    lift.copy(up);
    for (let i = 0; i < joints; i++) {
      const s = (i / 100) * bodyLength;
      pilot.behind(s - 0.45, back);
      pilot.behind(s + 0.45, q);
      pilot.behind(s, p);
      back.sub(q).normalize(); // forward
      // He keeps breathing and swaying when he stops.
      const sway = Math.min(1, s / 7) * 0.24;
      p.y += Math.sin(time * 1.9 - s * 0.42) * sway;
      p.x += Math.cos(time * 1.5 - s * 0.36) * sway;
      // Keep the back on top, leaning into turns.
      pilot.behind(s + 1.8, bend);
      pilot.behind(Math.max(-0.6, s - 1.8), aim);
      bend.add(aim).multiplyScalar(0.5).sub(p);
      aim.copy(up).addScaledVector(bend, 0.7);
      aim.addScaledVector(back, -aim.dot(back)).normalize();
      if (i) lift.lerp(aim, 0.22); else lift.copy(aim);
      lift.addScaledVector(back, -lift.dot(back)).normalize();
      side.crossVectors(back, lift).normalize();
      beast.setJoint(i, p, lift, side);

      if (i === 0) {
        head.origin.copy(p);
        // Lock eyes with the reader, brow lowered.
        q.copy(p).negate().normalize();
        q.y -= 0.2 * pilot.look;
        q.normalize();
        head.forward.copy(back).lerp(q, pilot.look * 0.92).normalize();
        head.forward.x += 0.05 * Math.sin(time * 1.1);
        head.forward.y += 0.04 * Math.sin(time * 1.7);
        head.forward.normalize();
        head.up.copy(up).lerp(lift, 0.5);
        head.up.addScaledVector(head.forward, -head.up.dot(head.forward)).normalize();
        head.side.crossVectors(head.forward, head.up).normalize();
      }
    }
  }

  // Lightning: two soft pulses inside the cloud, never more than one strike a second.
  let strike = -9, wait = 5;
  function lightning(dt: number) {
    wait -= dt * (pilot.rage > 0.5 ? 1 : 0.22);
    if (wait < 0) {
      wait = 1.5 + Math.random() * 2;
      strike = time;
      const away = 70 + Math.random() * 120;
      shared.uBolt.value.set((Math.random() - 0.5) * aspect * away * 0.8, -6 + Math.random() * 16, -away);
    }
    const age = time - strike;
    const pulse = (t: number) => (t < 0 ? 0 : Math.min(1, t / 0.05) * Math.exp(-t * 6));
    return Math.min(1, pulse(age) * 0.75 + pulse(age - 0.24) * 0.6);
  }

  function advance(dt: number) {
    time += dt;
    pilot.advance(dt);
    const pace = Math.min(1, pilot.speed / 42);
    swim += dt * (2.2 + pace * 9);
    skyTime += dt * (1 + pilot.rage * 1.6);
    const flash = lightning(dt), { hero, contact } = place(), view = Math.max(hero, contact);
    shared.uTime.value = skyTime;
    shared.uFlash.value = flash * (0.35 + 0.65 * view);
    shared.uRage.value = pilot.rage;
    shared.uZoom.value = camera.zoom = pilot.zoom;
    camera.updateProjectionMatrix();
    pilot.behind(6, shared.uEmber.value);
    shared.uEmber.value.y -= shared.uEmber.value.z * 0.1;
    shared.uOpen.value = view;
    shared.uMoonlit.value = hero;
    const roar = pilot.hold > 0 ? 0.07 * Math.sin(time * 34) : 0.03 * Math.sin(time * 1.4);
    beast.set("uTime", time);
    beast.set("uSwim", swim);
    beast.set("uDrag", pace);
    beast.set("uJaw", Math.max(0.02, pilot.jaw + roar * Math.min(1, pilot.jaw * 3)));
    beast.set("uRage", pilot.rage);
    beast.set("uFlash", flash);
    beast.set("uVeil", Math.max(0.8 * (1 - view), 0.5 * contact * (1 - hero)));
    // The roar rattles the glass.
    const shake = pilot.hold > 0 ? 0.035 * pilot.jaw : 0;
    camera.position.set(Math.sin(time * 41) * shake, Math.sin(time * 53) * shake, 0);
  }

  let frame = 0, previous = 0, count = 0;
  function draw() {
    pose();
    beast.update();
    if (count++ % 2 === 0) {
      shared.uGrain.value = (count >> 1) % 64;
      // The first passes build the picture up quickly. Lightning needs a fast response too.
      cloudMaterial.blendAlpha = Math.max(settle, 0.12 + 0.35 * shared.uFlash.value);
      settle *= 0.6;
      renderer.setRenderTarget(clouds);
      renderer.render(cloudScene, flatCamera);
      renderer.setRenderTarget(null);
    }
    renderer.clear();
    renderer.render(skyScene, flatCamera);
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = now - previous;
    if (elapsed < 12) return; // Fast displays draw every other frame.
    advance(previous ? Math.min(0.05, elapsed / 1000) : 0);
    previous = now;
    draw();
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  // Let the graphics driver prepare the shaders in the background, so the page never stalls.
  let stopped = false;
  renderer.setRenderTarget(clouds);
  const compiled = [renderer.compileAsync(cloudScene, flatCamera)];
  renderer.setRenderTarget(null);
  compiled.push(renderer.compileAsync(skyScene, flatCamera), renderer.compileAsync(scene, camera));
  const ready = Promise.all(compiled).then(() => {
    if (!stopped) frame = requestAnimationFrame(tick);
  });

  return {
    ready,
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      beast.dispose();
      clouds.dispose();
      vapour.dispose();
      plane.dispose();
      cloudMaterial.dispose();
      skyMaterial.dispose();
      renderer.dispose();
    },
  };
}
