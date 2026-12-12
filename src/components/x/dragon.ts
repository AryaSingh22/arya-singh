import { milestones } from "@/content/milestones";

// Model coordinates use the same 520 × 420 frame as the HTML links and poster.
export const width = 520;
export const height = 420;

const knots = [
  [178, 117, 34], [235, 91, 10], [315, 81, -25], [383, 108, -40],
  [395, 158, -36], [335, 201, -15], [233, 222, 16], [139, 247, 36],
  [108, 295, 46], [150, 342, 35], [245, 361, 5], [355, 348, -20],
  [432, 302, -30], [442, 251, -22], [422, 222, -12],
];

export function spine(t: number) {
  const u = Math.min(1, Math.max(0, t)) * (knots.length - 1);
  const i = Math.min(Math.floor(u), knots.length - 2);
  const f = u - i;
  return knots[i].map((b, j) => {
    const a = knots[Math.max(0, i - 1)][j];
    const c = knots[i + 1][j];
    const d = knots[Math.min(knots.length - 1, i + 2)][j];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  });
}

export const radius = (t: number) => 0.6 + (27 + 9 * Math.sin(Math.PI * t)) * (1 - Math.pow(t, 2.4));

// Smooth bend shared by the mesh and the links. Keep the skull rigid.
export function sway(t: number, time: number, x: number, y: number) {
  const depth = spine(t)[2];
  return [
    Math.sin(time * 0.7 - t * 7) * (2 + 6 * t) + x * depth * 0.12,
    Math.cos(time * 0.9 - t * 8) * (4 + 3 * t) + y * depth * 0.1,
  ];
}

// Space milestones by distance along the projected spine. The earliest
// event starts at the tail and the most recent sits beside the head.
function markerPositions(count: number) {
  const start = 0.055, end = 0.86;
  const steps = 300;
  const distances = [0];
  let [x, y] = spine(start);
  for (let i = 1; i <= steps; i++) {
    const [nextX, nextY] = spine(start + (end - start) * i / steps);
    distances.push(distances[i - 1] + Math.hypot(nextX - x, nextY - y));
    x = nextX;
    y = nextY;
  }
  return Array.from({ length: count }, (_, i) => {
    const distance = distances[steps] * i / Math.max(count - 1, 1);
    const index = distances.findIndex((d) => d >= distance);
    return start + (end - start) * index / steps;
  }).reverse();
}

export const scalePositions = markerPositions(milestones.length);
