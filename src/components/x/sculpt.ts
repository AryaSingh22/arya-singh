// The dragon is modelled in code. The skull and jaw are carved from soft shapes
// and everything else is swept along curves. One unit is the radius of the neck.
//
// Local axes: x runs forward, y up, z to the side. Each vertex also stores how
// far down the spine it sits, and the shader bends it along the body from there.

type V3 = [number, number, number];
/** x, y, z and thickness. */
type Knot = [number, number, number, number];
type Field = (x: number, y: number, z: number) => number;

export const bodyLength = 44;
export const part = { skin: 0, horn: 1, hair: 2, eye: 3, tooth: 4, flesh: 5, fin: 6, leg: 7 };

export function girth(s: number) {
  const u = Math.min(1, Math.max(0, s / bodyLength));
  return (0.84 + 0.26 * Math.sin(Math.PI * Math.pow(u, 0.7))) * (1 - Math.pow(u, 2.6)) + 0.05;
}

/* ---------- Soft shapes ---------- */

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const ramp = (v: number, width: number) => Math.min(1, Math.max(0, v / width));

function ball(x: number, y: number, z: number, [cx, cy, cz]: V3, [rx, ry, rz]: V3) {
  const px = x - cx, py = y - cy, pz = z - cz;
  const ux = px / rx, uy = py / ry, uz = pz / rz, vx = ux / rx, vy = uy / ry, vz = uz / rz;
  const a = Math.sqrt(ux * ux + uy * uy + uz * uz), b = Math.sqrt(vx * vx + vy * vy + vz * vz);
  return b ? (a * (a - 1)) / b : -Math.min(rx, ry, rz);
}

function limb(x: number, y: number, z: number, [ax, ay, az, ar]: Knot, [bx, by, bz, br]: Knot) {
  const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
  const qx = px - dx * h, qy = py - dy * h, qz = pz - dz * h;
  return Math.sqrt(qx * qx + qy * qy + qz * qz) - ar - (br - ar) * h;
}

const skull: Field = (x, y, side) => {
  const z = Math.abs(side);
  let d = limb(x, y, z, [-1.0, -0.08, 0, 0.8], [0.3, 0.04, 0, 0.84]);
  d = smin(d, ball(x, y, z, [0.35, 0.3, 0], [1.05, 0.84, 0.92]), 0.3);
  // A long, flat-topped muzzle that swells again at the nose.
  d = smin(d, limb(x, y, z * 0.9, [1.2, 0.14, 0, 0.66], [3.25, 0.1, 0, 0.46]), 0.35);
  d = smin(d, limb(x, y, z, [1.2, 0.72, 0, 0.2], [3.2, 0.36, 0, 0.13]), 0.25);
  d = smin(d, ball(x, y, z, [3.68, 0.14, 0], [0.42, 0.31, 0.44]), 0.16);
  d = smin(d, ball(x, y, z, [3.6, 0.44, 0.27], [0.36, 0.23, 0.2]), 0.09);
  d = smax(d, -ball(x, y, z, [3.86, 0.42, 0.35], [0.15, 0.1, 0.12]), 0.03);
  // Heavy brows that knit toward the nose, a hard cheekbone and the jaw muscle.
  d = smin(d, limb(x, y, z, [-0.3, 0.78, 0.76, 0.1], [0.8, 1.02, 0.86, 0.2]), 0.3);
  d = smin(d, limb(x, y, z, [0.8, 1.02, 0.86, 0.2], [1.5, 0.82, 0.78, 0.24]), 0.12);
  d = smin(d, limb(x, y, z, [1.5, 0.82, 0.78, 0.24], [2.45, 0.42, 0.34, 0.13]), 0.08);
  d = smin(d, limb(x, y, z, [0.3, 0.0, 0.92, 0.26], [1.95, 0.02, 0.64, 0.13]), 0.14);
  d = smin(d, ball(x, y, z, [0.35, -0.24, 0.74], [0.72, 0.5, 0.34]), 0.2);
  // The lip curls up over the fangs.
  d = smin(d, limb(x, y, z, [0.8, -0.16, 0.74, 0.13], [2.3, -0.2, 0.54, 0.13]), 0.1);
  d = smin(d, limb(x, y, z, [2.3, -0.2, 0.54, 0.13], [3.5, -0.06, 0.4, 0.15]), 0.1);
  // Sockets, open to the front so he can stare straight at you.
  d = smax(d, -ball(x, y, z, [1.72, 0.42, 0.9], [0.5, 0.24, 0.34]), 0.06);
  d = smax(d, -ball(x, y, z, [2.35, 0.4, 0.84], [0.66, 0.18, 0.32]), 0.12);
  // Solid bone between the brows and the bridge of the nose.
  d = smin(d, limb(x, y, z, [0.9, 0.74, 0.45, 0.3], [2.2, 0.42, 0.24, 0.2]), 0.12);
  // Lids that slant hard toward the nose.
  d = smin(d, limb(x, y, z, [1.1, 0.88, 0.95, 0.17], [2.15, 0.45, 0.52, 0.12]), 0.05);
  d = smin(d, limb(x, y, z, [1.15, 0.16, 0.92, 0.1], [2.1, 0.17, 0.58, 0.08]), 0.06);
  d = smax(d, -Math.max(y + 0.15, 0.6 - x), 0.06);
  return smax(d, -ball(x, y, z, [2, -0.24, 0], [1.6, 0.24, 0.42]), 0.05);
};

const jaw: Field = (x, y, side) => {
  const z = Math.abs(side);
  let d = limb(x, y, z, [0.35, -0.42, 0.68, 0.25], [3.05, -0.46, 0.3, 0.17]);
  d = smin(d, ball(x, y, z, [3.15, -0.46, 0], [0.42, 0.24, 0.4]), 0.14);
  d = smin(d, ball(x, y, z, [1.7, -0.62, 0], [1.6, 0.16, 0.52]), 0.2);
  d = smin(d, ball(x, y, z, [0.6, -0.52, 0.62], [0.55, 0.36, 0.3]), 0.2);
  return smax(d, y + 0.2, 0.05);
};

/* ---------- Geometry ---------- */

export function sculpt() {
  const position: number[] = [], normal: number[] = [], index: number[] = [];
  // Spine distance, part, distance along the feature, random phase.
  const data: number[] = [];
  // How much it moves with the jaw, and how open it is to light.
  const more: number[] = [];

  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  function vertex(p: V3, n: V3, d: number[], m: [number, number]) {
    const l = Math.hypot(...n) || 1;
    position.push(...p);
    normal.push(n[0] / l, n[1] / l, n[2] / l);
    data.push(...d);
    more.push(...m);
    return position.length / 3 - 1;
  }

  // Naive surface nets: one vertex in every cell the surface passes through.
  function carve(field: Field, min: V3, max: V3, step: number, jawed: 0 | 1) {
    const [nx, ny, nz] = min.map((m, i) => Math.ceil((max[i] - m) / step) + 1);
    const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
    const values = new Float32Array(nx * ny * nz);
    // Test the middle of each 4-cell block first and skip those far from the surface.
    const block = 4, far = block * step * 1.7;
    for (let k = 0; k < nz; k += block) for (let j = 0; j < ny; j += block) for (let i = 0; i < nx; i += block) {
      const centre = field(min[0] + (i + 1.5) * step, min[1] + (j + 1.5) * step, min[2] + (k + 1.5) * step);
      for (let c = k; c < Math.min(nz, k + block); c++) for (let b = j; b < Math.min(ny, j + block); b++) for (let a = i; a < Math.min(nx, i + block); a++) {
        values[at(a, b, c)] = Math.abs(centre) > far ? centre : field(min[0] + a * step, min[1] + b * step, min[2] + c * step);
      }
    }
    const ids = new Int32Array(values.length).fill(-1);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c = at(i, j, k), first = values[c] < 0;
      if (first === values[c + 1] < 0 && first === values[c + nx] < 0 && first === values[c + nx + 1] < 0
        && first === values[c + nx * ny] < 0 && first === values[c + nx * ny + 1] < 0
        && first === values[c + nx * ny + nx] < 0 && first === values[c + nx * ny + nx + 1] < 0) continue;
      let sx = 0, sy = 0, sz = 0, hits = 0;
      for (let axis = 0; axis < 3; axis++) for (let e = 0; e < 4; e++) {
        const o = [0, 0, 0];
        o[(axis + 1) % 3] = e & 1;
        o[(axis + 2) % 3] = e >> 1;
        const a = values[at(i + o[0], j + o[1], k + o[2])];
        const q = [...o];
        q[axis] = 1;
        const b = values[at(i + q[0], j + q[1], k + q[2])];
        if (a < 0 === b < 0) continue;
        o[axis] = a / (a - b);
        sx += o[0]; sy += o[1]; sz += o[2]; hits++;
      }
      if (!hits) continue;
      const x = min[0] + (i + sx / hits) * step, y = min[1] + (j + sy / hits) * step, z = min[2] + (k + sz / hits) * step;
      const h = 0.085;
      const n: V3 = [field(x + h, y, z) - field(x - h, y, z), field(x, y + h, z) - field(x, y - h, z), field(x, y, z + h) - field(x, y, z - h)];
      const l = Math.hypot(...n) || 1;
      const reach = 0.24;
      const open = Math.min(1, Math.max(0, field(x + n[0] / l * reach, y + n[1] / l * reach, z + n[2] / l * reach) / reach));
      // Gums, palate and throat blend into the skin.
      const inside = ramp((jawed ? 0.68 : 0.56) - (x - 0.6) * 0.105 - Math.abs(z), 0.06) * ramp(x - 0.3, 0.1) * ramp(3.45 - x, 0.12);
      const flesh = inside * (jawed
        ? ramp(n[1] / l - 0.15, 0.3) * ramp(y + 0.57, 0.1)
        : ramp(-0.02 - y, 0.08) * Math.max(ramp(-0.1 - n[1] / l, 0.3), ramp(n[0] / l - 0.2, 0.3)));
      ids[at(i, j, k)] = vertex([x, y, z], n, [0, part.skin, x, flesh], [jawed, open]);
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const a = values[at(i, j, k)] < 0;
      if (a !== values[at(i + 1, j, k)] < 0) quad(ids[at(i, j - 1, k - 1)], ids[at(i, j, k - 1)], ids[at(i, j, k)], ids[at(i, j - 1, k)]);
      if (a !== values[at(i, j + 1, k)] < 0) quad(ids[at(i - 1, j, k - 1)], ids[at(i, j, k - 1)], ids[at(i, j, k)], ids[at(i - 1, j, k)]);
      if (a !== values[at(i, j, k + 1)] < 0) quad(ids[at(i - 1, j - 1, k)], ids[at(i, j - 1, k)], ids[at(i, j, k)], ids[at(i - 1, j, k)]);
    }
  }

  function quad(a: number, b: number, c: number, d: number) {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    index.push(a, b, c, a, c, d);
  }

  type Sweep = { kind: number; s?: number; trail?: boolean; rings?: number; sides?: number; flat?: number; jaw?: number; phase?: number; across?: V3; loose?: number };

  // A tapered tube through the knots. With `trail`, distance behind the root
  // follows the spine, so hair wraps around a bend instead of poking out.
  function sweep(knots: Knot[], { kind, s = 0, trail = false, rings = 10, sides = 7, flat = 1, jaw: jawed = 0, phase = random(), across, loose = 1 }: Sweep) {
    const at = (u: number): Knot => {
      const f = Math.min(u, 0.99999) * (knots.length - 1), i = Math.floor(f), t = f - i;
      return knots[i].map((b, c) => {
        const a = knots[Math.max(0, i - 1)][c], d = knots[i + 1][c], e = knots[Math.min(knots.length - 1, i + 2)][c];
        const v = b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a)));
        return c === 3 ? Math.max(0, v) : v;
      }) as Knot;
    };
    let last = -1;
    for (let i = 0; i <= rings; i++) {
      const u = i / rings, p = at(u), a = at(Math.max(0, u - 0.02)), b = at(Math.min(1, u + 0.02));
      const t: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(...t) || 1;
      t[0] /= l; t[1] /= l; t[2] /= l;
      // Two directions across the tube, the second one lying near the z axis.
      // `across` picks the broad side of a flattened shape instead.
      const w = across ?? [0, 0, 0], along = w[0] * t[0] + w[1] * t[1] + w[2] * t[2];
      let e: V3 = across ? [w[0] - t[0] * along, w[1] - t[1] * along, w[2] - t[2] * along] : [-t[1], t[0], 0];
      const el = Math.hypot(...e);
      e = el > 0.05 ? [e[0] / el, e[1] / el, e[2] / el] : [0, 1, 0];
      const f: V3 = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
      const first = position.length / 3;
      for (let j = 0; j < sides; j++) {
        const turn = (j / sides) * Math.PI * 2, c = Math.cos(turn), q = Math.sin(turn) * flat;
        const x = p[0] + (e[0] * c + f[0] * q) * p[3];
        const n: V3 = [0, 1, 2].map((k) => e[k] * c * flat + f[k] * Math.sin(turn)) as V3;
        vertex([trail ? 0 : x, p[1] + (e[1] * c + f[1] * q) * p[3], p[2] + (e[2] * c + f[2] * q) * p[3]], n,
          [trail ? s - x : s, kind, u, phase], [jawed, loose]);
      }
      if (i) for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides;
        index.push(last + j, last + k, first + k, last + j, first + k, first + j);
      }
      last = first;
    }
  }

  // One spike of the mane, lying back along the body at an angle from the top.
  function tuft(s: number, angle: number, length: number, width: number, lift: number, loose = 0.6) {
    const r = girth(Math.max(0, s)) * 0.8, c = Math.cos(angle), q = Math.sin(angle);
    const knots = [[0, 0, 1], [0.3, 0.36, 0.95], [0.65, 0.6, 0.6], [1, 0.6, 0]].map(([t, out, w]): Knot => {
      const o = r + lift * length * out;
      return [-t * length, c * o, q * o, width * w];
    });
    sweep(knots, { kind: part.hair, s, trail: true, rings: 10, sides: 8, flat: 0.5, across: [0, -q, c], loose });
  }

  const both = (draw: (m: 1 | -1) => void) => { draw(1); draw(-1); };
  const mirror = (knots: Knot[], m: number) => knots.map(([x, y, z, r]) => [x, y, z * m, r] as Knot);

  // Body, a little deeper than it is wide, with a flattened belly.
  const rings = 230, sides = 28;
  for (let i = 0; i <= rings; i++) {
    const s = (i / rings) * bodyLength, r = girth(s);
    const slope = (girth(s + 0.1) - girth(s - 0.1)) / 0.2;
    for (let j = 0; j <= sides; j++) {
      const w = (j / sides) * Math.PI * 2, c = Math.cos(w), q = Math.sin(w);
      vertex([0, r * c * (c < 0 ? 0.92 : 1.06), r * q * 0.94], [slope, c, q], [s, part.skin, s, 0], [0, 1]);
    }
    if (i) for (let j = 0; j < sides; j++) {
      const b = position.length / 3 - sides - 1 + j, a = b - sides - 1;
      index.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }

  carve(skull, [-1.2, -1.1, -1.5], [4.4, 1.6, 1.5], 0.062, 0);
  carve(jaw, [-0.2, -1.1, -1.2], [3.8, 0, 1.2], 0.062, 1);

  both((m) => {
    // Eyes. Data holds the position on the iris instead of a length.
    const gaze: V3 = [0.8, 0.0, 0.6 * m];
    const first = position.length / 3;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 20; j++) {
      const a = (i / 12) * Math.PI, b = (j / 20) * Math.PI * 2;
      const n: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      const across = n[0] * -gaze[2] + n[2] * gaze[0];
      const front = n[0] * gaze[0] + n[1] * gaze[1] + n[2] * gaze[2];
      vertex([1.62 + n[0] * 0.38, 0.42 + n[1] * 0.32, (0.57 + n[2] * m * 0.32) * m], n, [0, part.eye, across, n[1]], [0, front]);
      if (i && j) {
        const c = first + i * 21 + j;
        index.push(c - 22, c - 21, c, c - 22, c, c - 1);
      }
    }

    // Antlers: one long beam, with a prong rising from it.
    const horn = (knots: Knot[], r = 14) => sweep(mirror(knots, m), { kind: part.horn, rings: r, sides: 10 });
    horn([[0.35, 0.9, 0.5, 0.24], [-0.45, 1.5, 0.74, 0.21], [-1.6, 1.9, 1.0, 0.19], [-2.7, 1.95, 1.2, 0.14], [-3.75, 2.45, 1.15, 0.03]], 22);
    horn([[-1.15, 1.7, 0.9, 0.17], [-1.35, 2.35, 1.08, 0.14], [-1.0, 3.1, 1.15, 0.03]]);
    horn([[-2.35, 1.9, 1.12, 0.13], [-2.85, 1.55, 1.42, 0.09], [-3.5, 1.5, 1.6, 0.02]], 9);

    // Ears.
    sweep(mirror([[0.0, 0.5, 0.78, 0.18], [-0.55, 0.72, 1.3, 0.3], [-1.2, 0.86, 1.72, 0.2], [-1.75, 1.12, 1.95, 0]], m),
      { kind: part.fin, rings: 12, sides: 10, flat: 0.35, across: [0.35, 1, 0], phase: 0 });

    // Teeth: x, length. Big fangs at the front, a saw of small ones behind.
    const tooth = (x: number, length: number, up: 1 | -1) => {
      const z = (0.7 - (x - 0.9) * 0.135) * m;
      const y = up > 0 ? -0.3 : -0.06;
      sweep([[x, y, z, length * 0.22 + 0.02], [x + 0.03, y + up * length * 0.6, z + 0.04 * m, length * 0.15], [x - 0.08, y + up * length * 1.12, z + 0.02 * m, 0]],
        { kind: part.tooth, rings: 6, sides: 7, jaw: up > 0 ? 1 : 0 });
    };
    for (const [x, l] of [[1.1, 0.26], [1.45, 0.3], [1.8, 0.3], [2.15, 0.34], [2.5, 0.32], [3.0, 0.78], [3.5, 0.36]]) tooth(x, l, -1);
    for (const [x, l] of [[1.28, 0.24], [1.62, 0.26], [1.97, 0.28], [2.32, 0.28], [2.7, 0.32], [3.4, 0.56]]) tooth(x, l, 1);

    // The two long whiskers, thick at the lip.
    sweep(mirror([[3.3, 0.06, 0.38, 0.11], [3.6, -0.02, 0.9, 0.1], [3.35, 0.2, 1.6, 0.088], [2.2, 0.1, 2.25, 0.078], [0.5, -0.65, 2.6, 0.068], [-1.5, -1.15, 2.7, 0.058], [-3.6, -0.7, 2.6, 0.046], [-5.6, 0.4, 2.4, 0.03], [-7.4, 0.9, 2.3, 0]], m),
      { kind: part.hair, rings: 60, sides: 6, phase: 0.3 + 0.2 * m, loose: 3 });

    // Brows that burn upward like flames.
    for (const [x, l, w, o] of [[1.75, 1.0, 0.15, 0.1], [1.4, 1.55, 0.2, 0.22], [1.0, 1.9, 0.2, 0.36]]) {
      sweep(mirror([[x, 0.86, 0.72 + o * 0.4, w], [x - l * 0.3, 1.02 + l * 0.2, 0.86 + o, w * 1.05], [x - l * 0.72, 1.12 + l * 0.46, 0.98 + o * 1.5, w * 0.6], [x - l * 1.05, 1.2 + l * 0.86, 1.0 + o * 1.6, 0]], m), { kind: part.hair, rings: 12, sides: 8, flat: 0.45, across: [0.3, 1, 0], loose: 0.35 });
    }
    // Blades of fur along the jaw.
    for (const [x, y, l] of [[0.35, -0.1, 1.7], [0.2, 0.25, 1.9], [0.45, -0.4, 1.5]]) {
      sweep(mirror([[x, y, 0.86, 0.24], [x - l * 0.45, y - 0.05, 1.22, 0.24], [x - l * 0.85, y + 0.06, 1.5, 0.13], [x - l * 1.2, y + 0.26, 1.62, 0]], m), { kind: part.hair, rings: 12, sides: 8, flat: 0.45, across: [0, 1, 0], loose: 0.4 });
    }
    // Mane: thick swept-back spikes in rows behind the cheeks.
    const row = (s: number, angles: number[], length: number, width: number, lift: number) =>
      angles.forEach((a, i) => tuft(s, a * m, length * (1 + 0.3 * Math.sin(i * 2.4 + s * 3)), width, lift));
    row(-0.15, [1.1, 1.4, 1.7, 2.0, 2.3, 2.6], 2.5, 0.23, 0.6);
    row(0.4, [0.4, 0.7, 1.0, 1.25, 1.55, 1.85, 2.15, 2.45], 3.6, 0.29, 0.55);
    row(1.2, [0.25, 0.55, 0.85, 1.15, 1.4, 1.7, 2.0], 3.4, 0.27, 0.46);
    row(2.3, [0.3, 0.6, 0.9, 1.2, 1.5], 2.9, 0.24, 0.4);
    row(3.4, [0.35, 0.75, 1.15], 2.3, 0.2, 0.34);
    // Beard at the hinge of the jaw and under the chin.
    for (const [x, l, w] of [[0.7, 1.3, 0.2], [1.15, 1.0, 0.17]]) {
      sweep(mirror([[x, -0.62, 0.62, w], [x - l * 0.55, -0.95, 0.86, w * 0.85], [x - l * 1.2, -1.05, 0.95, 0]], m), { kind: part.hair, rings: 8, sides: 7, flat: 0.5, jaw: 1, loose: 0.4 });
    }

    // Wiry arms and legs, with four hooked claws each.
    for (const s of [7.6, 24]) {
      const r = girth(s), k = s < 20 ? 1.05 : 0.95;
      const leg = (knots: Knot[], kind = part.leg, ringCount = 12, sides = 10) =>
        sweep(mirror(knots.map(([x, y, z, w]) => [x * k, y * k, z * k + r * 0.5, w * k]), m), { kind, s, rings: ringCount, sides, phase: (s < 20 ? 0 : 0.5) + (m > 0 ? 0.25 : 0) });
      leg([[0.35, 0.05, 0, 0.6], [0.0, -0.55, 0.6, 0.52], [-0.75, -1.2, 0.95, 0.34], [-1.2, -1.6, 1.05, 0.27], [-0.55, -2.05, 1.15, 0.3], [0.1, -2.45, 1.25, 0.21], [0.45, -2.65, 1.3, 0.27]], part.leg, 26, 12);
      leg([[-1.05, -1.5, 1.05, 0.22], [-1.7, -1.55, 1.2, 0.14], [-2.3, -1.3, 1.3, 0]], part.leg, 7);
      for (const [dx, dz] of [[0.8, -0.55], [1.05, -0.05], [0.9, 0.5], [-0.55, 0.35]]) {
        leg([[0.4, -2.62, 1.3, 0.2], [0.4 + dx * 0.55, -2.5, 1.3 + dz * 0.6, 0.15], [0.4 + dx, -2.75, 1.3 + dz, 0.13]], part.leg, 7, 8);
        leg([[0.4 + dx * 0.93, -2.7, 1.3 + dz * 0.94, 0.14], [0.4 + dx * 1.3, -2.8, 1.3 + dz * 1.25, 0.1], [0.4 + dx * 1.42, -3.25, 1.3 + dz * 1.35, 0]], part.tooth, 8, 7);
      }
    }
  });

  sweep([[0.9, -0.42, 0, 0.28], [2.0, -0.34, 0, 0.26], [2.9, -0.3, 0, 0.18], [3.25, -0.18, 0, 0.02]], { kind: part.flesh, rings: 14, sides: 10, jaw: 1, flat: 0.45, across: [0, 0, 1] });
  for (const [z, l] of [[0, 1.0], [0.16, 0.75], [-0.16, 0.75]]) {
    sweep([[3.25, -0.62, z, 0.13], [3.15 - l * 0.2, -0.75 - l * 0.45, z * 1.3, 0.12], [3.0 - l * 0.55, -0.7 - l, z * 1.5, 0]], { kind: part.hair, rings: 8, sides: 7, flat: 0.6, jaw: 1, loose: 0.5 });
  }

  // Crest over the crown, running into the fins down his back.
  for (let i = 0; i < 6; i++) tuft(-0.2 + i * 0.95, 0, 2.1 - i * 0.17, 0.32 - i * 0.02, 0.75);
  for (let s = 5.6, i = 0; s < bodyLength - 2.5; s += 0.72 + girth(s) * 0.32, i++) {
    const r = girth(s), h = (0.3 + r * 0.62) * (1 + 0.1 * Math.sin(i * 2.4));
    sweep([[0.45 * h, r * 0.82, 0, 0.46 * h], [0.1 * h, r + h * 0.45, 0, 0.32 * h], [-1.0 * h, r + h * 1.05, 0, 0]], { kind: part.hair, s, rings: 7, sides: 8, flat: 0.3, phase: 0, loose: 0 });
  }
  // A plume at the tip of the tail.
  for (let i = 0; i < 9; i++) tuft(bodyLength - 1.7 + (i % 3) * 0.35, (i / 9) * Math.PI * 2, 2.5 + (i % 3) * 0.7, 0.24, 0.3, 0.9);

  // Wind every triangle to face outward, so the ink outline can be drawn from the back faces.
  const px = (v: number) => position[v * 3] - data[v * 4];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
    const ux = px(b) - px(a), uy = position[b * 3 + 1] - position[a * 3 + 1], uz = position[b * 3 + 2] - position[a * 3 + 2];
    const vx = px(c) - px(a), vy = position[c * 3 + 1] - position[a * 3 + 1], vz = position[c * 3 + 2] - position[a * 3 + 2];
    const sum = (o: number) => normal[a * 3 + o] + normal[b * 3 + o] + normal[c * 3 + o];
    if ((uy * vz - uz * vy) * sum(0) + (uz * vx - ux * vz) * sum(1) + (ux * vy - uy * vx) * sum(2) < 0) {
      index[i + 1] = c;
      index[i + 2] = b;
    }
  }

  return {
    position: new Float32Array(position), normal: new Float32Array(normal),
    data: new Float32Array(data), more: new Float32Array(more), index: new Uint32Array(index),
  };
}

export type Model = ReturnType<typeof sculpt>;
