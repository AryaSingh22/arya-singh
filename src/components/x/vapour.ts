// A small repeating block of 3D noise that the clouds are carved from.
export const vapourSize = 64;

const hash = (x: number, y: number, z: number, seed: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** One random number per corner of an n × n × n grid that wraps round. */
function grid(n: number, seed: number) {
  const values = new Float32Array(n * n * n);
  for (let k = 0, o = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) values[o++] = hash(i, j, k, seed);
  return values;
}

// Smooth blends between random corners.
function soft(n: number) {
  const corner = grid(n, n);
  return (x: number, y: number, z: number) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const u = fade(x - i), v = fade(y - j), w = fade(z - k);
    const at = (a: number, b: number, c: number) => corner[(i + a) % n + n * ((j + b) % n + n * ((k + c) % n))];
    return mix(mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v),
      mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v), w);
  };
}

// One minus the distance to the nearest of a scatter of points: round, cauliflower lumps.
function lumps(n: number) {
  const px = grid(n, n + 1), py = grid(n, n + 2), pz = grid(n, n + 3);
  return (x: number, y: number, z: number) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    let best = 1;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) {
      const row = n * ((j + b + n) % n + n * ((k + c + n) % n));
      for (let a = -1; a < 2; a++) {
        const o = row + (i + a + n) % n;
        const dx = i + a + px[o] - x, dy = j + b + py[o] - y, dz = k + c + pz[o] - z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < best) best = d;
      }
    }
    return 1 - Math.sqrt(best);
  };
}

/** Red holds the broad billows and green the fine detail that frays their edges. */
export function vapour() {
  const n = vapourSize, out = new Uint8Array(n * n * n * 2);
  const soft4 = soft(4), soft8 = soft(8), lumps4 = lumps(4), lumps8 = lumps(8), lumps16 = lumps(16);
  const byte = (v: number) => Math.max(0, Math.min(255, v * 255));
  for (let k = 0, o = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, z = k / n;
    const w8 = lumps8(x * 8, y * 8, z * 8), w16 = lumps16(x * 16, y * 16, z * 16);
    const billow = lumps4(x * 4, y * 4, z * 4) * 0.62 + w8 * 0.26 + w16 * 0.12;
    const haze = soft4(x * 4, y * 4, z * 4) * 0.62 + soft8(x * 8, y * 8, z * 8) * 0.38;
    out[o++] = byte(haze * 0.42 + billow * 0.72 - 0.08);
    out[o++] = byte(w8 * 0.55 + w16 * 0.45);
  }
  return out;
}
