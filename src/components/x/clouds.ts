// Strips of inked cartoon cloud, painted once and then drifted past the dragon.
// Each strip wraps round, so it can scroll for ever. The colours are data, not
// paint: red is the tone, green the lit rim, blue the ink line, alpha the cover.
// The sky colours them, so the same clouds work by moonlight and in a storm.

export type Strip = { width: number; height: number; pixels: Uint8Array };
type Heap = { width: number; height: number; crown: number; size: number; seed: number };

/** Small rounds for the horizon, then medium, then big ones close to the reader. */
const heaps: Heap[] = [
  { width: 2400, height: 480, crown: 330, size: 92, seed: 5 },
  { width: 2400, height: 560, crown: 380, size: 130, seed: 9 },
  { width: 2700, height: 620, crown: 330, size: 205, seed: 17 },
];

function dice(seed: number) {
  let s = seed * 7919 + 13;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Round = { x: number; y: number; r: number; lit: number; behind: boolean; luck: number[] };

function arrange({ width, height, crown, size, seed }: Heap) {
  const random = dice(seed), rounds: Round[] = [];
  const count = Math.max(3, Math.round(width / size / 2.6));
  const towers = Array.from({ length: count }, (_, i) => ({ u: (i + 0.5 + (random() - 0.5) * 0.7) / count, h: 0.35 + 0.65 * random(), w: 0.05 + 0.05 * random() }));
  const top = (u: number) => Math.min(1, 0.16 + Math.max(...towers.map((t) => {
    const d = Math.abs(((u - t.u) % 1 + 1.5) % 1 - 0.5);
    return t.h * Math.exp(-((d / t.w) ** 2));
  })) * 0.86);
  const add = (u: number, down: number, size: number, behind = false) => {
    const c = top(u) * crown, r = size * (0.45 + 0.55 * Math.min(1, top(u) * 1.4));
    rounds.push({
      x: u * width, y: size * 0.35 + crown - c + down + r * 0.85, r, behind,
      lit: Math.max(0, Math.min(1, (c - down) / crown)), luck: [random(), random(), random(), random()],
    });
  };
  const step = size / width;
  // A lively edge of small and large rounds, then broad quiet ones underneath.
  for (let u = 0; u < 1;) { const k = 0.42 + 0.95 * random() ** 2; add(u, random() * size * 0.12, size * k); u += step * k * (0.8 + 0.35 * random()); }
  for (let u = 0; u < 1;) { const k = 0.3 + 0.25 * random(); add(u, -size * (0.1 + 0.22 * random()), size * k * 1.15, true); u += step * (0.45 + 0.75 * random()); }
  for (let row = 1; row * size * 0.95 < height + size; row++) {
    for (let u = 0; u < 1;) { const k = 0.8 + 0.75 * random(); add(u, size * (0.95 * row + 0.6 * random() - 0.25), size * k); u += step * k * (0.8 + 0.4 * random()); }
  }
  return rounds.sort((a, b) => Number(b.behind) - Number(a.behind) || (a.y - a.r) - (b.y - b.r));
}

// One round the way a cartoonist does it: shade, a crescent of light, now and
// then a curl, and a line along the crown that thins out at both ends.
function ball(g: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, { x, y, r, lit, behind, luck }: Round, size: number) {
  const line = 2.1, base = 0.1 + 0.62 * lit ** 1.15;
  const tone = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255);
  g.save();
  g.translate(x, y);
  g.scale(1.22, 1);
  const shade = g.createRadialGradient(0, r * 1.1, r * 0.5, 0, r * 1.1, r * 2.1);
  shade.addColorStop(0, `rgb(${tone(base - 0.34)},0,0)`);
  shade.addColorStop(0.55, `rgb(${tone(base - 0.06)},0,0)`);
  shade.addColorStop(1, `rgb(${tone(base + 0.12)},0,0)`);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fillStyle = shade;
  g.fill();

  if (lit > 0.3) {
    g.save();
    g.clip();
    const crescent = (dx: number, dy: number, k: number, fill: string) => {
      g.beginPath();
      g.arc(0, 0, r * 1.01, 0, Math.PI * 2);
      g.arc(dx * r, dy * r, r * k, 0, Math.PI * 2, true);
      g.fillStyle = fill;
      g.fill("evenodd");
    };
    if (luck[0] > 0.2) crescent(0.1 + 0.05 * luck[0], 0.17 + 0.08 * luck[0], 0.97, `rgb(${tone(base + 0.36)},0,0)`);
    if (luck[1] > 0.25) crescent(0.03, 0.13, 0.99, `rgb(${tone(base + 0.3)},255,0)`);
    g.restore();
  }

  const mark = `rgb(${tone(base)},0,255)`;
  if (r > size * 0.8 && luck[2] < 0.4 && lit > 0.15 && !behind) {
    const flip = luck[0] > 0.5 ? 1 : -1, cx = flip * r * 0.34, cy = -r * 0.4;
    const at = (t: number, side: number) => {
      const a = -Math.PI * 0.62 + t * 3.6, d = r * 0.36 * (1 - t) ** 0.8 + side * line * 0.55 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1));
      return [cx + flip * Math.cos(a) * d, cy + Math.sin(a) * d] as const;
    };
    g.beginPath();
    for (let k = 0; k <= 40; k++) g.lineTo(...at(k / 40, 1));
    for (let k = 40; k >= 0; k--) g.lineTo(...at(k / 40, -1));
    g.closePath();
    g.fillStyle = mark;
    g.fill();
  }

  const from = -Math.PI * (0.94 - 0.2 * luck[0]), to = -Math.PI * (0.05 + 0.18 * luck[3]), middle = (from + to) / 2;
  g.beginPath();
  g.arc(0, 0, r + line * 0.45, from, to);
  g.arc(-Math.cos(middle) * line * 1.1, -Math.sin(middle) * line * 1.1, r + line * 0.18, to, from, true);
  g.closePath();
  g.fillStyle = mark;
  g.fill();
  g.restore();
}

export function paintClouds(): Strip[] {
  return heaps.map((heap) => {
    const { width, height, size } = heap;
    const canvas = typeof OffscreenCanvas === "undefined"
      ? Object.assign(document.createElement("canvas"), { width, height })
      : new OffscreenCanvas(width, height);
    const g = canvas.getContext("2d", { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D;
    for (const round of arrange(heap)) {
      const reach = round.r * 1.3;
      for (const shift of [-width, 0, width]) {
        const x = round.x + shift;
        if (x > -reach && x < width + reach) ball(g, { ...round, x }, size);
      }
    }
    // Multiply by the cover, so edges stay clean when the strip is scaled.
    const pixels = new Uint8Array(g.getImageData(0, 0, width, height).data.buffer);
    for (let i = 0; i < pixels.length; i += 4) {
      const a = pixels[i + 3];
      if (a === 255) continue;
      for (let c = 0; c < 3; c++) pixels[i + c] = pixels[i + c] * a / 255;
    }
    return { width, height, pixels };
  });
}
