import { upstream } from "@/content/site";

const MINT = "hsl(160 60% 56%)";

/** Shown when WebGL isn't available: the same helix of PR cubes, drawn flat. */
export function ChainFallback() {
  const n = upstream.length;
  const s = 15;
  const pts = upstream.map((_, i) => {
    const a = i * 0.78;
    return { x: 200 + Math.cos(a) * 95, y: 360 - i * 36 - Math.sin(a) * 18, z: Math.sin(a) };
  });
  const order = pts.map((p, i) => ({ ...p, i })).sort((a, b) => a.z - b.z);
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={MINT} strokeOpacity=".3" />
      {order.map(({ x, y, i }) => {
        const head = i === n - 1;
        const edge = head ? MINT : "hsl(45 5% 30%)";
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <polygon points={`0,${-s} ${s},${-s / 2} 0,0 ${-s},${-s / 2}`} fill={head ? "hsl(160 30% 20%)" : "hsl(60 4% 12%)"} stroke={edge} />
            <polygon points={`${-s},${-s / 2} 0,0 0,${s} ${-s},${s / 2}`} fill={head ? "hsl(160 30% 14%)" : "hsl(60 4% 8%)"} stroke={edge} />
            <polygon points={`${s},${-s / 2} 0,0 0,${s} ${s},${s / 2}`} fill={head ? "hsl(160 30% 11%)" : "hsl(60 4% 10%)"} stroke={edge} />
          </g>
        );
      })}
    </svg>
  );
}
