import { CatmullRomCurve3, Vector3 } from "three";

/** Across and down in picture pixels, then depth, where 1 is the radius of his neck. */
export type Spot = [number, number, number];
export type Frame = { width: number; height: number };

/** Half the height of the view at a depth of 1, for a 45° lens. */
export const lens = Math.tan((45 * Math.PI) / 360);

export function toWorld({ width, height }: Frame, [x, y, z]: Spot, target = new Vector3()) {
  return target.set((x / width - 0.5) * 2 * z * lens * width / height, (0.5 - y / height) * 2 * z * lens, -z);
}

export type Stop = {
  at: Spot;
  /** Neck-widths a second. */
  speed: number;
  /** Size of the swimming wave. */
  wave?: number;
  jaw?: number;
  /** The way the still picture has it, straight at the reader, or looming over them. Ahead if left out. */
  gaze?: "home" | "reader" | "loom";
  /** Curl round this point, back to the outside. */
  coil?: [number, number];
  /** Hang here for this many seconds. */
  hold?: number;
  /** The live scene opens here, in the same pose as the still picture. */
  opening?: boolean;
};

/** Something his body can lie along. */
export type Trail = {
  /** A point this far behind the nose, and which way his back faces there. */
  behind(distance: number, target: Vector3, back?: Vector3): Vector3;
};

const gap = 0.3; // spacing of the recorded path
const step = 0.1;

type Knot = Stop & { point: Vector3 };
type Crumb = { p: Vector3; back: Vector3; goal: Knot };

/**
 * Flies the dragon. The head follows a curve through the stops at whatever speed
 * each asks for, and the body swims through exactly where the head has been.
 */
export class Pilot implements Trail {
  speed = 8;
  /** Seconds left to hang in place, and how long he has been hanging. */
  hold = 0;
  held = 0;
  private aim!: Knot;
  private perch?: Knot;
  private knots: Knot[] = [];
  private readonly path: Crumb[] = [];
  private t = 0;
  private phase = 0;
  private ahead = 0; // recorded path in front of the nose
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly c = new Vector3();
  private readonly m = new Vector3();

  constructor(private frame: Frame, private next: () => Stop[]) {
    // Fly unseen to the opening pose, so the scene starts where the picture is.
    let last: Knot | undefined;
    for (let i = 0; i < 40000 && !last?.opening; i++) last = this.move(step);
    this.speed = this.aim.speed;
  }

  /** The stop he is heading for, or hanging at. */
  get goal(): Stop {
    return this.hold > 0 && this.perch ? this.perch : this.aim;
  }

  private knot = (stop: Stop): Knot => ({ ...stop, point: toWorld(this.frame, stop.at) });

  /** Drop the plan and fly this instead, after hanging here a little longer if he already is. */
  divert(stops: Stop[], wait = 0) {
    this.knots.length = Math.min(this.knots.length, 4);
    this.knots.push(...stops.map(this.knot));
    if (this.hold > 0) this.hold = wait;
    this.held = 0;
  }

  // A centripetal curve: it never overshoots or loops between uneven stops.
  private curve(t: number, target: Vector3) {
    const [a, b, c, d] = this.knots.map((k) => k.point);
    const ab = Math.sqrt(a.distanceTo(b)) || 1, bc = Math.sqrt(b.distanceTo(c)) || 1, cd = Math.sqrt(c.distanceTo(d)) || 1;
    for (const k of ["x", "y", "z"] as const) {
      const m1 = ((b[k] - a[k]) / ab - (c[k] - a[k]) / (ab + bc) + (c[k] - b[k]) / bc) * bc;
      const m2 = ((c[k] - b[k]) / bc - (d[k] - b[k]) / (bc + cd) + (d[k] - c[k]) / cd) * bc;
      target[k] = b[k] + t * (m1 + t * (3 * (c[k] - b[k]) - 2 * m1 - m2 + t * (2 * (b[k] - c[k]) + m1 + m2)));
    }
    return target;
  }

  private facing({ coil }: Knot, p: Vector3, target: Vector3) {
    if (!coil) return target.set(0, 1, 0);
    return toWorld(this.frame, [...coil, -p.z], target).negate().add(p).setZ(0).normalize();
  }

  // Record a little more of the path, with the swimming wave folded in.
  private extend() {
    const { a, b, c, m } = this;
    const last = this.path[this.path.length - 1]?.p;
    for (let guard = 0; guard < 400; guard++) {
      while (this.knots.length < 6) this.knots.push(...this.next().map(this.knot));
      this.curve(this.t, a);
      this.curve(this.t + 0.002, b).sub(a);
      this.t += (step * 0.002) / Math.max(b.length(), 2e-6);
      this.phase += step * 0.4;
      const [, from, to] = this.knots, f = Math.min(1, this.t);
      const wave = (from.wave ?? 0) + ((to.wave ?? 0) - (from.wave ?? 0)) * f;
      b.normalize();
      const back = this.facing(from, a, new Vector3()).lerp(this.facing(to, a, m), f);
      back.z += 0.35; // Tipped toward the reader.
      c.set(0, 1, 0).addScaledVector(b, -b.y).normalize();
      a.addScaledVector(c, Math.sin(this.phase) * wave);
      a.addScaledVector(c.cross(b), Math.cos(this.phase * 0.83) * wave * 0.7);
      if (this.t >= 1) {
        this.t = 0;
        this.knots.shift();
      }
      if (last && last.distanceTo(a) < gap) continue;
      this.path.push({ p: a.clone(), back: back.normalize(), goal: to });
      if (this.path.length > 800) this.path.splice(0, 300);
      return;
    }
  }

  /** Returns the stop he just reached, if any. */
  private move(distance: number) {
    while (this.path.length < 2 || this.ahead < distance + 12 * gap) {
      this.extend();
      this.ahead += gap;
    }
    this.ahead -= distance;
    const before = this.aim;
    this.aim = this.path[Math.max(0, this.path.length - 1 - Math.floor(this.ahead / gap))].goal;
    if (!before || before === this.aim) return;
    if (before.hold) {
      this.perch = before;
      this.hold = before.hold;
      this.held = 0;
    }
    return before;
  }

  advance(dt: number) {
    const held = this.hold > 0;
    if (held) {
      this.hold -= dt;
      this.held += dt;
    }
    this.speed += ((held ? 0 : this.aim.speed) - this.speed) * (1 - Math.exp(-dt / (held ? 0.12 : 0.4)));
    this.move(this.speed * dt);
  }

  behind(distance: number, target: Vector3, back?: Vector3) {
    const u = this.path.length - 1 - (this.ahead + distance) / gap;
    const i = Math.min(this.path.length - 2, Math.max(0, Math.floor(u))), f = Math.min(1, Math.max(0, u - i));
    back?.lerpVectors(this.path[i].back, this.path[i + 1].back, f);
    return target.lerpVectors(this.path[i].p, this.path[i + 1].p, f);
  }
}

/** For the close-up of his face: a fixed neck that rears up when he roars. */
export class Perch implements Trail {
  private readonly points: Vector3[] = [];
  private readonly centre = new Vector3();
  private readonly along = new Vector3();
  private pose = -1;

  constructor(private frame: Frame, private calm: Spot[], private angry: Spot[], private coil: [number, number]) {}

  /** 0 rests, 1 rears up. */
  set(rage: number) {
    if (Math.abs(rage - this.pose) < 0.001) return;
    this.pose = rage;
    const spots = this.calm.map((a, i) => a.map((v, k) => v + (this.angry[i][k] - v) * rage) as Spot);
    const curve = new CatmullRomCurve3(spots.map((s) => toWorld(this.frame, s)), false, "centripetal");
    this.points.splice(0, Infinity, ...curve.getSpacedPoints(Math.round(curve.getLength() / gap)));
  }

  behind(distance: number, target: Vector3, back?: Vector3) {
    const u = Math.max(0, distance / gap), i = Math.min(this.points.length - 2, Math.floor(u));
    const from = this.points[i], to = this.points[i + 1];
    // Straight on past the end of the curve.
    target.copy(from).addScaledVector(this.along.copy(to).sub(from), u - i);
    if (back) {
      toWorld(this.frame, [...this.coil, -target.z], this.centre);
      back.copy(target).sub(this.centre).normalize();
      back.z += 0.35;
    }
    return target;
  }
}
