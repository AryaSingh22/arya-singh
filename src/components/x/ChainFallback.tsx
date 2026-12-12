import { upstream } from "@/content/site";
import { useMedia } from "./lib";

const MINT = "hsl(160 92% 58%)";

/** Shown when WebGL isn't available: the same chain, drawn flat as isometric cubes. */
export function ChainFallback() {
  const portrait = useMedia("(max-aspect-ratio: 1/1)", false);
  const n = upstream.length;
  const W = portrait ? 600 : 1200;
  const H = portrait ? 1000 : 600;
  const s = portrait ? 38 : 46;
  const pts = upstream.map((_, i) => {
    const t = i / (n - 1);
    return portrait
      ? { x: 300 + Math.sin(t * Math.PI * 2.2) * 150, y: 110 + t * 760 }
      : { x: 90 + t * 1020, y: 300 - Math.sin(t * Math.PI * 1.25) * 90 };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden preserveAspectRatio="xMidYMid meet">
      {pts.slice(1).map((p, i) => (
        <line
          key={`l${i}`}
          x1={pts[i].x}
          y1={pts[i].y}
          x2={p.x}
          y2={p.y}
          stroke={MINT}
          strokeOpacity=".45"
          strokeDasharray="6 6"
        />
      ))}
      {pts.map((p, i) => {
        const head = i === n - 1;
        const stroke = head ? MINT : "hsl(45 5% 30%)";
        return (
          <g key={i} transform={`translate(${p.x} ${p.y - s / 2})`}>
            <polygon points={`0,${-s} ${s},${-s / 2} 0,0 ${-s},${-s / 2}`} fill={head ? MINT : "hsl(60 4% 12%)"} stroke={stroke} />
            <polygon points={`${-s},${-s / 2} 0,0 0,${s} ${-s},${s / 2}`} fill={head ? "hsl(160 70% 40%)" : "hsl(60 4% 8%)"} stroke={stroke} />
            <polygon points={`${s},${-s / 2} 0,0 0,${s} ${s},${s / 2}`} fill={head ? "hsl(160 70% 30%)" : "hsl(60 4% 10%)"} stroke={stroke} />
            <text x={0} y={s + 26} textAnchor="middle" fill={head ? MINT : "hsl(45 5% 60%)"} fontFamily="Geist Mono Variable, monospace" fontSize="14">
              #{upstream[i].prs[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
