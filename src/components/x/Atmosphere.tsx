import { useEffect, useRef } from "react";
import { animateFlight } from "./flight";

function Clouds() {
  return (
    <>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="mist" x2="0" y2="1">
            <stop stopColor="#548d80" stopOpacity=".38" />
            <stop offset="1" stopColor="#112621" stopOpacity=".1" />
          </linearGradient>
          <g id="kumo" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path fill="url(#mist)" d="M-15 148V63Q19 27 60 56C74 0 150-6 171 46C207 35 234 57 232 84H367Q383 84 383 92T367 100H289Q269 100 269 109T285 118H436Q458 118 458 127T436 136H212Q193 136 193 145T212 154H315Q332 154 332 162T315 170H-15Z" />
            <path d="M-5 83Q19 44 61 67C87 95 103 57 81 60C68 63 82 76 86 67M67 53C94-14 180 20 163 73C149 114 85 90 104 56C121 27 155 63 133 72C118 78 115 57 128 62M166 57C205 39 225 69 220 90H296M-5 110C23 75 81 91 77 124C74 155 32 144 38 121C43 106 64 118 56 127" />
            <path d="M-5 125C8 97 32 101 38 103M80 117H185C203 117 204 130 185 130H120C97 130 98 146 119 146H178M94 102H157M168 102H250M-5 157H90M208 125H363M415 92H513M363 161H427M465 161H484M285 64H341M143 187H284" />
            <path stroke="#ccb073" d="M3 93Q22 68 46 78M81 42C99 15 131 18 145 38M105 110H135M281 145H391M175 177H226M390 111H475" />
          </g>
        </defs>
      </svg>
      {["north", "east", "south", "west"].map((corner) => (
        <svg key={corner} className={`cloud cloud-${corner}`} viewBox="0 0 520 196" stroke="#73baa6" strokeWidth="1.35">
          <use href="#kumo" />
        </svg>
      ))}
    </>
  );
}

export function Atmosphere({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // Start on the approach, so even the still frame shows the dragon.
  const elapsed = useRef(10);
  useEffect(() => {
    if (canvas.current) return animateFlight(canvas.current, elapsed, paused);
  }, [paused]);

  return (
    <div aria-hidden className="atmosphere" data-paused={paused}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <Clouds />
    </div>
  );
}
