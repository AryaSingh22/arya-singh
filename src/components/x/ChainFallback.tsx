import { PR_AT, SEGMENTS, segT, spine, thickness } from "./dragon";

const MINT = "#5fd3a9";
const prSet = new Set(PR_AT);

/** Shown when WebGL isn't available: the same serpent of block scales, drawn flat. */
export function ChainFallback() {
  const turn = 0.6;
  const proj = (t: number) => {
    const [x, y, z] = spine(t);
    const X = x * Math.cos(turn) - z * Math.sin(turn);
    const Z = x * Math.sin(turn) + z * Math.cos(turn);
    const k = 0.42; // seen a little from above, like the 3D view
    const Y = y * Math.cos(k) - Z * Math.sin(k);
    return { x: 200 + X * 110, y: 200 - Y * 110, z: y * Math.sin(k) + Z * Math.cos(k) };
  };
  const segs = Array.from({ length: SEGMENTS - 1 }, (_, i) => ({ i, t: segT(i), ...proj(segT(i)) }));
  const order = [...segs].sort((a, b) => a.z - b.z);
  const h = proj(1);
  const n = proj(0.985);
  const ang = (Math.atan2(h.y - n.y, h.x - n.x) * 180) / Math.PI;

  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <polyline points={segs.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={MINT} strokeOpacity=".35" strokeDasharray="3 3" />
      {order.map(({ i, t, x, y }) => {
        const pr = prSet.has(i);
        const s = thickness(t) * 84 * (pr ? 1.35 : 1);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <polygon points={`0,${-s / 2} ${s / 2},0 0,${s / 2} ${-s / 2},0`} fill={pr ? "#17261f" : "#1a1a18"} stroke={pr ? MINT : "#4a4943"} />
            <polygon points={`0,${-s / 2} ${s / 2},0 0,0`} fill="#2a2a27" opacity=".7" />
          </g>
        );
      })}
      <g transform={`translate(${h.x} ${h.y}) rotate(${ang}) scale(1.5)`}>
        <path d="M-12,-9 L4,-8 L22,0 L4,8 L-12,9 Z" fill="#1a1a18" stroke="#504f48" />
        <path d="M-8,-8 L-24,-20 M-8,8 L-24,20" stroke="#5a5951" strokeWidth="2" strokeLinecap="round" />
        <circle cx="6" cy="-4" r="1.8" fill={MINT} />
        <circle cx="6" cy="4" r="1.8" fill={MINT} />
      </g>
    </svg>
  );
}
