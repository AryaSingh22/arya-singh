import {
  AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DataTexture, type IUniform, LinearFilter, LinearMipmapLinearFilter, Mesh, OneFactor,
  OneMinusSrcAlphaFactor, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer, ZeroFactor,
} from "three";
import { Beast, joints, printing, tint } from "./beast";
import type { Strip } from "./clouds";
import { forge } from "./forge";
import { Perch, Pilot, type Trail } from "./pilot";
import { bodyLength, type Model } from "./sculpt";
import { type Bank, bandFlight, contactFlight, heroFlight, perch, type SceneName, type SceneSet, sets } from "./sets";

/* ---------- Sky ---------- */

const backdrop = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }
`;

const skyShader = /* glsl */ `
  ${printing}
  uniform vec4 uBolts[40];
  uniform float uBoltWidth[40], uBolt;
  uniform int uBoltCount;
  float bolt(vec2 p) {
    float d = 1e5;
    for (int i = 0; i < 40; i++) {
      if (i >= uBoltCount) break;
      vec2 a = uBolts[i].xy, b = uBolts[i].zw - a, q = p - a;
      d = min(d, length(q - b * clamp(dot(q, b) / dot(b, b), 0.0, 1.0)) - uBoltWidth[i]);
    }
    return d;
  }
  void main() {
    vec2 px = place();
    float glow = moonlight(px);
    vec3 color = mix(uSkyHigh, uSkyLow, px.y / uFull.y);
    color = mix(color, uGlow, smoothstep(0.80, 0.82, glow + 0.02 * noise(px * 0.02)) * 0.95);
    if (glow < 0.81) color = mix(color, mix(uSkyLow, uGlow, 0.62), dots(px, smoothstep(0.18, 0.80, glow) * 0.95));
    color = mix(color, uGlow, 0.16 * uFlash);
    if (uBoltCount > 0) {
      float d = bolt(px + 3.0 * (noise(px * 0.05) - 0.5));
      color = mix(color, uGlow, smoothstep(9.0, 8.0, d) * 0.55 * uBolt);
      color = mix(color, vec3(1.0, 0.98, 0.88), smoothstep(0.8, -0.8, d) * uBolt);
    }
    gl_FragColor = vec4(print(color, px), 1.0) * smoothstep(uOpen, uOpen + 130.0, px.y + 0.001);
  }
`;

/* ---------- Clouds ---------- */

const bankVertex = /* glsl */ `
  uniform float uTopEdge, uDepth;
  void main() { gl_Position = vec4(position.x, mix(-1.0, uTopEdge, position.y * 0.5 + 0.5), uDepth, 1.0); }
`;

const bankShader = /* glsl */ `
  ${printing}
  uniform sampler2D uStrip;
  uniform vec2 uStripSize, uTone;
  uniform float uTopLine, uLift, uDrift;
  void main() {
    vec2 px = place();
    float across = smoothstep(0.25, 0.85, px.x / uFull.x);
    vec2 at = vec2(px.x + uDrift, px.y - uTopLine + uLift * across);
    if (at.y < 0.0) discard;
    vec4 c = texture2D(uStrip, vec2(at.x, min(at.y, uStripSize.y - 2.0)) / uStripSize);
    if (c.a < 0.004) discard;
    vec3 mark = c.rgb / c.a;
    float tone = mix(uTone.x, uTone.y, across), v = mark.r + 0.10 * uFlash;
    // Three inks and paper, shaded with dots, warmer and brighter near the moon.
    vec3 c0 = mix(uInk, uHaze, 0.10 + 0.20 * tone), c1 = mix(uInk, uHaze, 0.28 + 0.55 * tone);
    vec3 c2 = mix(uInk, uHaze, 0.46 + 0.80 * tone), c3 = mix(mix(uInk, uHaze, 0.62 + 0.80 * tone), uTop, 0.85 * tone);
    vec3 color = mix(c0, c1, v > 0.40 ? 1.0 : dots(px, smoothstep(0.08, 0.40, v)));
    color = mix(color, c2, v > 0.66 ? 1.0 : dots(px, smoothstep(0.42, 0.66, v)));
    color = mix(color, c3, smoothstep(0.84, 0.86, v));
    float near = pow(moonlight(px), 0.3);
    float warm = smoothstep(0.10, 0.62, near) * smoothstep(0.06, 0.24, tone);
    color = mix(color, mix(uGlow, uHaze, 0.45), v > 0.5 ? warm * 0.55 : 0.0);
    color = mix(color, mix(uGlow, vec3(1.0, 0.97, 0.84), 0.4), smoothstep(0.4, 0.6, mark.g) * smoothstep(0.02, 0.12, warm));
    color = mix(color, uGlow, 0.22 * uFlash * smoothstep(0.5, 0.8, v));
    color = mix(color, mix(uInk, uHaze, 0.05 + 0.18 * tone), smoothstep(0.25, 0.75, mark.b));
    gl_FragColor = vec4(print(color, px), 1.0) * c.a * smoothstep(uOpen, uOpen + 130.0, px.y + 0.001);
  }
`;

/* ---------- The light that leaves his eyes ---------- */

const glowVertex = /* glsl */ `
  uniform float uReach;
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    vec4 view = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * (view + vec4(position.xy * uReach, 0.0, 0.0));
  }
`;
const glowShader = /* glsl */ `
  uniform vec3 uEye;
  uniform float uPower;
  varying vec2 vAt;
  void main() { float r = max(0.0, 1.0 - length(vAt)); gl_FragColor = vec4(uEye * r * r * uPower, 0.0); }
`;

/* ---------- One scene ---------- */

// Moonlit when it's fixed, a storm while it's crashing.
const palettes = {
  uSkyLow: ["#163430", "#2A1A12"], uSkyHigh: ["#0B1716", "#120E0C"], uHaze: ["#3F7268", "#4B4A38"],
  uTop: ["#D9E8D6", "#C9A66B"], uGlow: ["#F4E3A6", "#FFB321"], uInk: ["#07100F", "#07100F"],
} as const;
const inks = Object.entries(palettes).map(([name, [calm, storm]]) => ({ name, calm: tint(calm), storm: tint(storm) }));
const eyes = { calm: tint("#FFC23A"), storm: tint("#FF3A1C") };

const quad = new PlaneGeometry(2, 2);
const ease = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);
const blend = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const;

function flat(material: ShaderMaterial, order: number, geometry: BufferGeometry = quad) {
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

export type Reader = {
  failing: boolean;
  /** Asked for less motion. */
  gentle: boolean;
  /** The pointer, from -1 to 1 across and down the window. */
  x: number; y: number;
  /** Drops below 1 when the device can't keep up. */
  sharpness: number;
};

class View {
  private readonly context: ImageBitmapRenderingContext;
  readonly size = new Vector2(1, 1);
  onReady?: () => void;
  visible = false;
  /** Its canvas has changed size since the last frame. */
  stale = false;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(45, 1, 0.3, 400);
  private readonly air: Record<string, IUniform>;
  private readonly beast: Beast;
  private readonly banks: { bank: Bank; uniforms: Record<string, IUniform>; shift: number }[];
  private readonly glows: Mesh<PlaneGeometry, ShaderMaterial>[];
  private readonly trail: Trail;
  private readonly pilot?: Pilot;
  private readonly flight?: ReturnType<typeof heroFlight>;
  private readonly set: SceneSet;
  private time = 0;
  private swim = 0.6;
  private rage: number;
  private jaw: number;
  private look = 1;
  private jolt = 0;
  private blink = 3;
  private strike = { age: 9, wait: 0.4 };
  private readonly gaze = new Vector3();
  private readonly v = Array.from({ length: 6 }, () => new Vector3());

  constructor(readonly canvas: HTMLCanvasElement, private readonly name: SceneName, private readonly renderer: WebGLRenderer, model: Model, strips: Texture[], private readonly reader: Reader) {
    this.context = canvas.getContext("bitmaprenderer")!;
    const set = this.set = sets[name], { width, height } = set.frame;
    this.camera.aspect = width / height;
    this.rage = this.angry ? 1 : 0;
    this.jaw = this.rage ? 0.5 : 0.06;
    this.air = {
      uFrame: { value: new Vector4(0, 0, 1, 1) }, uFull: { value: new Vector2(width, height) }, uScreen: { value: this.size },
      uMoonAt: { value: new Vector2(...set.moon.at) }, uMoonSize: { value: set.moon.size }, uFade: { value: new Vector2(...(set.fade ?? [0, 0] as const)) },
      uDot: { value: 6.5 }, uRage: { value: 0 }, uFlash: { value: 0 }, uOpen: { value: -1e3 },
      uBolts: { value: Array.from({ length: 40 }, () => new Vector4()) }, uBoltWidth: { value: new Array(40).fill(0) }, uBoltCount: { value: 0 }, uBolt: { value: 0 },
      ...Object.fromEntries(inks.map(({ name, calm }) => [name, { value: calm.clone() }])),
    };
    this.scene.add(flat(new ShaderMaterial({ vertexShader: backdrop, fragmentShader: skyShader, uniforms: this.air, depthWrite: false }), 0.5));

    // He goes on first, so the sky is only drawn where he isn't.
    this.beast = new Beast(model, this.air);
    this.beast.set("uStretch", set.stretch ?? 1.6);
    this.beast.set("uShade", set.shade ?? 0);
    this.scene.add(this.beast.mesh);

    // Clouds go on after him, furthest first. His depth decides which ones cover him.
    this.banks = set.banks.map((bank, i) => {
      const image = strips[bank.strip].image as { width: number; height: number };
      const uniforms = {
        ...this.air, uStrip: { value: strips[bank.strip] }, uStripSize: { value: new Vector2(image.width, image.height) },
        uTone: { value: new Vector2(...bank.tone) }, uTopLine: { value: bank.top }, uLift: { value: bank.lift ?? 0 },
        uDrift: { value: bank.from }, uTopEdge: { value: 1 }, uDepth: { value: 0 },
      };
      const material = new ShaderMaterial({ vertexShader: bankVertex, fragmentShader: bankShader, uniforms, transparent: true, depthWrite: false, ...blend });
      this.scene.add(flat(material, 1 + i));
      return { bank, uniforms, shift: 0 };
    });

    this.glows = [1, -1].map(() => {
      const material = new ShaderMaterial({
        vertexShader: glowVertex, fragmentShader: glowShader, transparent: true, depthWrite: false, blending: CustomBlending,
        blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
        uniforms: { uEye: this.beast.uniforms.uEye, uPower: { value: 0 }, uReach: { value: 1 } },
      });
      const mesh = flat(material, 20) as Mesh<PlaneGeometry, ShaderMaterial>;
      this.scene.add(mesh);
      return mesh;
    });

    if (name === "face") {
      this.trail = new Perch(set.frame, perch.calm, perch.angry, perch.coil);
    } else {
      if (name === "hero") this.flight = heroFlight(reader);
      this.trail = this.pilot = new Pilot(set.frame, this.flight?.plan ?? (name === "band" ? bandFlight() : contactFlight));
    }
    this.resize();
  }

  /** The storm belongs to the crash module and the sky above it. */
  private get angry() {
    return this.reader.failing && (this.name === "hero" || this.name === "face");
  }

  resize() {
    const { canvas, set, air, camera } = this, { width, height } = set.frame;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio, 1.5) * this.reader.sharpness;
    this.size.set(Math.round(w * ratio), Math.round(h * ratio));
    if (canvas.width !== this.size.x || canvas.height !== this.size.y) {
      canvas.width = this.size.x;
      canvas.height = this.size.y;
    }
    // Crop exactly as `object-fit: cover` crops the still picture underneath.
    const scale = Math.max(w / width, h / height);
    const [left, top] = getComputedStyle(canvas).objectPosition.split(" ").map((part, i) => {
      const spare = i ? height - h / scale : width - w / scale;
      return part.endsWith("%") ? spare * parseFloat(part) / 100 : -parseFloat(part) / scale;
    });
    const density = scale * ratio;
    air.uFrame.value.set(left, top, this.size.y, density);
    air.uDot.value = Math.max(set.dot ?? 6.5, 3.4 / scale);
    this.beast.set("uLine", Math.max(set.line ?? 4.2, 1.9 / scale));
    air.uOpen.value = this.name === "band" ? -parseFloat(getComputedStyle(canvas.parentElement!).marginTop) / scale : -1e3;
    camera.setViewOffset(width * density, height * density, left * density, top * density, this.size.x, this.size.y);
    for (const { bank, uniforms } of this.banks) {
      const m = camera.projectionMatrix.elements;
      uniforms.uDepth.value = (-bank.z * m[10] + m[14]) / bank.z;
      uniforms.uTopEdge.value = Math.min(1, 1 - 2 * (bank.top - (bank.lift ?? 0) - top) * density / this.size.y);
    }
  }

  /** The reader pressed a button. */
  react() {
    const { pilot, flight, reader } = this;
    if (this.angry) {
      this.jolt = 1;
      this.strike.wait = 0;
    }
    if (!pilot || !flight) return;
    const home = pilot.hold > 0 && !!pilot.goal.opening;
    if (reader.failing) pilot.divert(flight.crash(), home ? 1.1 : 0);
    else pilot.divert(flight.fix(home), home ? 7 : 0);
  }

  private lightning(dt: number) {
    const { strike, air, set, reader } = this;
    strike.age += dt;
    strike.wait -= dt;
    if (this.rage > 0.5 && strike.wait < 0 && set.bolts) {
      strike.age = 0;
      strike.wait = 1.6 + Math.random() * 2.2;
      const [from, to] = set.bolts[Math.floor(Math.random() * set.bolts.length)], { height } = set.frame;
      const long = height * (0.35 + 0.3 * Math.random());
      let count = 0, x = from + Math.random() * (to - from), y = -20;
      const add = (x2: number, y2: number, width: number) => {
        if (count >= 40) return;
        air.uBolts.value[count].set(x, y, x2, y2);
        air.uBoltWidth.value[count++] = width;
        x = x2;
        y = y2;
      };
      const lean = (Math.random() - 0.5) * 34;
      for (let i = 1; i <= 11; i++) {
        const width = 7 * (1 - i / 15);
        add(x + lean + (Math.random() - 0.5) * 95, i * long / 11, width);
        if (Math.random() < 0.4 && i < 10) {
          const fork = [x, y], way = Math.random() < 0.5 ? -1 : 1;
          for (let j = 0; j < 3; j++) add(x + way * (30 + Math.random() * 55), y + 26 + Math.random() * 40, width * (0.5 - j * 0.14));
          [x, y] = fork;
        }
      }
      air.uBoltCount.value = count;
    }
    // Two beats, never more. People who ask for less motion get one soft fade.
    const { age } = strike;
    const shown = reader.gentle ? Math.max(0, 1 - age / 0.9) : age < 0.1 ? 1 : age < 0.18 ? 0.35 : age < 0.42 ? 1 : Math.max(0, 1 - (age - 0.42) / 0.25);
    air.uBolt.value = shown;
    if (!shown) air.uBoltCount.value = 0;
    air.uFlash.value = reader.gentle ? 0 : shown * 0.8;
  }

  private pose() {
    const { beast, trail, pilot, set, time } = this, { head } = beast, stretch = set.stretch ?? 1.6;
    const [at, fore, aft, back, side, gaze] = this.v;
    for (let i = 0; i < joints; i++) {
      const s = i / 100 * bodyLength * stretch;
      trail.behind(Math.max(0, s - 0.4), fore);
      trail.behind(s + 0.4, aft);
      trail.behind(s, at, back);
      fore.sub(aft).normalize();
      // A slow ripple runs down him even when he hangs still.
      const sway = Math.min(1, Math.max(0, s - 1) / 12) * 0.34;
      at.addScaledVector(back, Math.sin(time * 1.7 - s * 0.3) * sway);
      at.z += Math.cos(time * 1.3 - s * 0.26) * sway;
      if (!i) at.y += Math.sin(time * 1.1) * 0.05;
      back.addScaledVector(fore, -back.dot(fore)).normalize();
      side.crossVectors(fore, back).normalize();
      beast.setJoint(i, at, back, side);
      if (i) continue;

      const { origin, forward, up } = head;
      origin.copy(at);
      const [calm, angry] = set.gaze;
      const way = pilot?.goal.gaze;
      if (way === "reader") gaze.copy(at).negate().normalize();
      else if (way === "loom") gaze.set(-0.68, -0.18, 0.71);
      else gaze.set(...calm).lerp(up.set(...angry), this.rage);
      gaze.x += this.reader.x * 0.22;
      gaze.y -= this.reader.y * 0.16;
      this.gaze.lerp(gaze.normalize(), this.gaze.lengthSq() ? 0.12 : 1);
      forward.copy(fore).lerp(this.gaze, this.look);
      forward.x += 0.03 * Math.sin(time * 0.9);
      forward.y += 0.03 * Math.sin(time * 1.4);
      forward.normalize();
      up.set(0, 1, 0).addScaledVector(forward, -forward.y).normalize();
      head.side.crossVectors(forward, up).normalize();
      for (const v of [forward, up, head.side]) v.multiplyScalar(set.head ?? 1.25);
    }

    // A halo on each eye that faces the reader.
    this.glows.forEach((glow, i) => {
      const m = i ? -1 : 1;
      glow.position.copy(head.origin).addScaledVector(head.forward, 1.9).addScaledVector(head.up, 0.46).addScaledVector(head.side, 0.78 * m);
      aft.copy(head.forward).multiplyScalar(0.6).addScaledVector(head.side, 0.8 * m).normalize();
      const seen = Math.max(0, Math.min(1, aft.dot(at.copy(glow.position).negate().normalize()) * 2 + 0.2));
      glow.material.uniforms.uPower.value = seen * (0.08 + 0.34 * this.rage);
      glow.material.uniforms.uReach.value = 0.9 + 0.3 * this.rage;
    });
  }

  advance(dt: number) {
    const { air, beast, pilot, trail, reader } = this, { uniforms } = beast;
    this.time += dt;
    const { time } = this;
    this.rage += ((this.angry ? 1 : 0) - this.rage) * ease(dt, this.angry ? 0.12 : 0.4);
    const rage = this.rage;
    air.uRage.value = rage;
    for (const { name, calm, storm } of inks) air[name].value.lerpColors(calm, storm, rage);

    // His mouth. Angry, he roars, snarls, and roars again.
    let jaw = pilot ? pilot.goal.jaw ?? 0.06 : 0.04, roar = 0;
    const resting = !pilot || (pilot.hold > 0 && pilot.goal.gaze === "home");
    if (rage > 0.5 && resting) {
      const beat = (pilot ? pilot.held : time) % 4.6;
      roar = beat < 2.4 ? 1 : 0;
      jaw = roar ? (pilot ? 0.5 : 0.4) : 0.14;
    } else if (pilot?.goal.gaze === "loom") roar = 1;
    this.jaw += (jaw + this.jolt * 0.12 - this.jaw) * ease(dt, 0.13);
    beast.set("uJaw", Math.max(0.02, this.jaw + (roar && !reader.gentle ? 0.025 * Math.sin(time * 31) : 0.02 * Math.sin(time * 1.4))));

    if (pilot) {
      // People who ask for less motion get slower flights.
      pilot.advance(dt * (reader.gentle ? 0.7 : 1));
      this.look += ((pilot.goal.gaze ? 1 : 0) - this.look) * ease(dt, 0.45);
    } else (trail as Perch).set(rage);

    // Red and glaring, or gold and half asleep.
    const stern = this.set.stern ? 1 : rage;
    uniforms.uEye.value.lerpColors(eyes.calm, eyes.storm, stern);
    this.blink -= dt;
    if (this.blink < -0.16) this.blink = 2.5 + Math.random() * 4;
    const sleepy = this.name === "face" ? 0.02 : 0.3;
    beast.set("uLid", this.blink < 0 ? -1 : sleepy + (0.2 - sleepy) * stern);
    beast.set("uSlant", -0.8 * stern);

    const pace = pilot ? Math.min(1, pilot.speed / 42) : 0;
    this.swim += dt * (1.2 + pace * 9);
    beast.set("uTime", time + this.swim * 0.4);
    // Up close, his whisker sways without crossing his eye.
    beast.set("uSwim", pilot ? this.swim : 1.7 + 0.7 * Math.sin(time * 1.1));
    beast.set("uDrag", 0.15 + pace * 0.8);

    this.lightning(dt);
    for (const layer of this.banks) {
      layer.shift += dt * layer.bank.drift * (1 + 2.4 * rage);
      layer.uniforms.uDrift.value = layer.bank.from + layer.shift + reader.x * 260 / layer.bank.z;
    }

    // The roar rattles the glass.
    this.jolt *= Math.exp(-dt / 0.16);
    const shake = reader.gentle ? 0 : this.jolt * 0.16 + (roar && rage > 0.5 ? 0.012 : 0) + (pilot?.goal.gaze === "loom" ? 0.03 : 0);
    this.camera.position.set(Math.sin(time * 61) * shake, Math.sin(time * 47) * shake, 0);
    this.pose();
    beast.update();
  }

  draw() {
    const { renderer } = this, { x, y } = this.size, sheet = renderer.domElement as unknown as OffscreenCanvas;
    if (sheet.width !== x || sheet.height !== y) renderer.setSize(x, y, false);
    renderer.render(this.scene, this.camera);
    // Handing the picture over costs nothing. Copying it took as long as drawing it.
    this.context.transferFromImageBitmap(sheet.transferToImageBitmap());
    this.onReady?.();
    this.onReady = undefined;
  }

  compile() {
    return this.renderer.compileAsync(this.scene, this.camera);
  }

  /** False while the graphics driver resets. The last picture stays up until it is back. */
  get ready() {
    return !this.renderer.getContext().isContextLost();
  }

  dispose() {
    this.scene.traverse((item) => {
      if (item instanceof Mesh && item.material instanceof ShaderMaterial) item.material.dispose();
    });
    this.beast.dispose();
  }
}

/* ---------- The stage ---------- */

function texture({ width, height, pixels }: Strip) {
  const t = new DataTexture(pixels, width, height);
  t.wrapS = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

function sheet() {
  const renderer = new WebGLRenderer({ canvas: new OffscreenCanvas(1, 1), antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0, 0);
  return renderer;
}

/**
 * Draws every scene off screen and hands each finished picture to its canvas on
 * the page. Only the scenes in view are drawn.
 */
export class Stage {
  readonly reader: Reader = { failing: true, gentle: false, x: 0, y: 0, sharpness: 1 };
  private readonly pointer = new Vector2();
  private readonly views = new Set<View>();
  // The close-up shares the screen with its neighbours, so it has a sheet of its own size.
  private readonly wide = sheet();
  private readonly small = sheet();
  private frame = 0;
  private previous = 0;
  private playing = false;
  private pace = 16;
  private steady = 0;
  private readonly watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) for (const view of this.views) if (view.canvas === target) view.visible = isIntersecting;
  });
  private readonly sizer = new ResizeObserver((entries) => {
    for (const { target } of entries) for (const view of this.views) if (view.canvas === target) view.stale = true;
  });

  constructor(private readonly model: Model, private readonly strips: Texture[]) {
    window.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
      if (pointerType === "mouse") this.pointer.set(clientX / window.innerWidth * 2 - 1, clientY / window.innerHeight * 2 - 1);
    }, { passive: true });
  }

  async add(canvas: HTMLCanvasElement, name: SceneName, onReady: () => void) {
    const view = new View(canvas, name, name === "face" ? this.small : this.wide, this.model, this.strips, this.reader);
    view.onReady = onReady;
    // Let the graphics driver prepare in the background, so the page never stalls.
    await view.compile();
    // Have the first frame waiting before the reader scrolls to it.
    view.advance(0);
    view.draw();
    this.views.add(view);
    this.watcher.observe(canvas);
    this.sizer.observe(canvas);
    return () => {
      this.views.delete(view);
      this.watcher.unobserve(canvas);
      this.sizer.unobserve(canvas);
      view.dispose();
    };
  }

  /** The reader crashed a case, or applied the fix. */
  react(failing: boolean) {
    this.reader.failing = failing;
    for (const view of this.views) view.react();
  }

  play(on: boolean) {
    if (on === this.playing) return;
    this.playing = on;
    cancelAnimationFrame(this.frame);
    this.previous = 0;
    if (on) this.frame = requestAnimationFrame(this.tick);
  }

  /** If he stays under about 40 frames a second, draw fewer pixels. One slow frame doesn't count. */
  private adapt(elapsed: number) {
    this.pace += (Math.min(elapsed, 40) - this.pace) * 0.03;
    if (++this.steady < 120 || this.pace < 25 || this.reader.sharpness < 0.7) return;
    this.steady = 0;
    this.pace = 16;
    this.reader.sharpness *= 0.85;
    for (const view of this.views) view.stale = true;
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const elapsed = now - this.previous;
    if (elapsed < 12) return; // Fast displays draw every other frame.
    const dt = this.previous ? Math.min(0.05, elapsed / 1000) : 0;
    this.previous = now;
    const { reader, pointer } = this, shown = [...this.views].filter((v) => v.visible && v.ready);
    if (!shown.length) return;
    if (elapsed < 100) this.adapt(elapsed);
    reader.x += (pointer.x - reader.x) * ease(dt, 0.35);
    reader.y += (pointer.y - reader.y) * ease(dt, 0.35);
    for (const view of shown) if (view.stale) {
      view.stale = false;
      view.resize();
    }
    for (const view of shown) {
      view.advance(dt);
      view.draw();
    }
  };
}

let opening: Promise<Stage> | undefined;

/** Builds the stage once, however many scenes ask for it. */
export function openStage() {
  opening ??= (async () => {
    const { model, strips } = forge();
    const [shape, clouds] = await Promise.all([model, strips]);
    return new Stage(shape, clouds.map(texture));
  })();
  return opening;
}
