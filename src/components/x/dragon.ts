import { upstream } from "@/content/site";

/*
  Shape of the sky-serpent prop, shared by the 3D scene and the flat fallback.
  The body is a coil of block scales joined by chain links. Nine of the larger
  scales stand for Arya's upstream pull requests.
*/

export const PRS = upstream.map((u) => ({
  label: `${u.repo} #${u.prs[0]}`,
  url: `https://github.com/${u.repo}/pull/${u.prs[0]}`,
}));

export const SEGMENTS = 38;

export type V3 = [number, number, number];

/** A point on the spine. t runs from the tail (0) to the head (1); time sends a slow wave along it. */
export function spine(t: number, time = 0): V3 {
  const a = t * Math.PI * 2.55 + 0.4;
  const r = 1.2 * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
  const wave = 0.07 * Math.sin(t * Math.PI * 7 - time * 0.9);
  return [
    Math.cos(a) * (r + wave),
    (t - 0.5) * 2.5 + 0.2 * Math.sin(t * Math.PI * 3) + wave * 0.8,
    Math.sin(a) * (r + wave),
  ];
}

/** Scale thickness: a thin tail, a full body and a slightly narrower neck. */
export function thickness(t: number) {
  const body = Math.sin(Math.PI * Math.pow(t, 0.75));
  return 0.1 + 0.22 * body;
}

/** Which segment indices carry a pull request, spread evenly along the body. */
export const PR_AT: number[] = PRS.map((_, i) => Math.round(7 + (i * (SEGMENTS - 12)) / (PRS.length - 1)));

export const segT = (i: number) => i / (SEGMENTS - 1);
