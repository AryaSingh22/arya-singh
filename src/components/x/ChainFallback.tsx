import { upstream } from "@/content/site";

/** Shown when WebGL isn't available: the same chain, drawn flat as isometric cubes. */
export function ChainFallback() {
  const n = upstream.length;
  return (
    <svg viewBox="0 0 1200 600" className="h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      {upstream.map((u, i) => {
        const x = 90 + i * (1020 / (n - 1));
        const y = 330 - Math.sin((i / (n - 1)) * Math.PI * 1.25) * 90;
        const s = 46;
        const head = i === n - 1;
        const stroke = head ? "hsl(160 92% 58%)" : "hsl(45 5% 30%)";
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {i > 0 && (
              <line
                x1={-(1020 / (n - 1)) + s}
                y1={Math.sin(((i - 1) / (n - 1)) * Math.PI * 1.25) * 90 - Math.sin((i / (n - 1)) * Math.PI * 1.25) * 90}
                x2={-s}
                y2={0}
                stroke="hsl(160 92% 58%)"
                strokeOpacity=".5"
                strokeDasharray="6 6"
              />
            )}
            <polygon points={`0,${-s} ${s},${-s / 2} 0,0 ${-s},${-s / 2}`} fill="hsl(60 4% 12%)" stroke={stroke} />
            <polygon points={`${-s},${-s / 2} 0,0 0,${s} ${-s},${s / 2}`} fill="hsl(60 4% 8%)" stroke={stroke} />
            <polygon points={`${s},${-s / 2} 0,0 0,${s} ${s},${s / 2}`} fill="hsl(60 4% 10%)" stroke={stroke} />
            <text x={0} y={s + 30} textAnchor="middle" fill={head ? "hsl(160 92% 58%)" : "hsl(45 5% 55%)"} fontFamily="Geist Mono Variable, monospace" fontSize="14">
              #{u.prs[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
