import { useEffect, useRef } from "react";
import type { Media } from "@/content/site";
import { useReducedMotion } from "./lib";
import { cn } from "@/lib/utils";

/*
  Visuals for the project rows: real screenshots and a screen recording from
  Arya's repos, and small diagrams redrawn from each repo's own README.
*/

function Frame({ children, light, className }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-line",
        light ? "bg-[#f8f9f7]" : "bg-slab/60",
        className,
      )}
    >
      {children}
    </div>
  );
}

function DemoVideo({ m }: { m: Extract<Media, { kind: "video" }> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduced) { v.pause(); return; }
    // play only while it's on screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      threshold: 0.35,
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <video
      ref={ref}
      className="block aspect-[960/704] w-full"
      poster={m.poster}
      muted
      loop
      playsInline
      preload="metadata"
      controls
      aria-label={m.alt}
    >
      <source src={m.webm} type="video/webm" />
      <source src={m.src} type="video/mp4" />
    </video>
  );
}

const Box = ({ title, lines, accent }: { title: string; lines: string[]; accent?: boolean }) => (
  <div className={cn("rounded-md border px-3 py-2.5", accent ? "border-signal/40 bg-signal/[0.04]" : "border-line bg-void/60")}>
    <p className={cn("font-mono text-[10px] uppercase tracking-[0.14em]", accent ? "text-signal/90" : "text-faint")}>{title}</p>
    <p className="mt-1 text-[12.5px] leading-snug text-dim">{lines.join(" · ")}</p>
  </div>
);

const Arrow = ({ label }: { label?: string }) => (
  <div className="flex items-center justify-center gap-2 py-1 font-mono text-[10px] text-faint" aria-hidden>
    <span>↓</span>
    {label && <span>{label}</span>}
  </div>
);

function Diagram({ which }: { which: "arb" | "aa" | "ibc" | "conclave" }) {
  if (which === "conclave") return (
    <div className="p-5">
      <Box title="Mandate" lines={["An agent sets spending limits and permissions"]} />
      <Arrow />
      <Box title="Sealed intent" lines={["The agent submits an encrypted bid"]} />
      <Arrow />
      <Box accent title="Session" lines={["The chain resolves bids and settles the exchange atomically"]} />
    </div>
  );
  if (which === "arb")
    return (
      <div className="p-5">
        <Box title="Data plane" lines={["WebSocket account streamer", "Jupiter price feed", "price sanity guard"]} />
        <Arrow />
        <Box title="Detection" lines={["arbitrage detector", "path finder, up to 4 hops"]} />
        <Arrow />
        <Box title="Risk gate" lines={["Kelly sizing", "circuit breakers", "VaR", "caps"]} />
        <Arrow />
        <Box accent title="Execution" lines={["Jupiter swap", "optional flash-loan wrap", "Jito bundle or multi-RPC broadcast"]} />
      </div>
    );
  if (which === "aa")
    return (
      <div className="p-5">
        <Box title="UserOperation" lines={["signed by the owner key or a session key"]} />
        <Arrow label="optional" />
        <Box title="Verifying paymaster" lines={["a sponsor pays the gas, the wallet needs zero ETH"]} />
        <Arrow />
        <Box title="Bundler → EntryPoint v0.7" lines={["handleOps"]} />
        <Arrow label="first op only" />
        <Box accent title="SmartWallet" lines={["deployed by the factory at its CREATE2 address", "then validates and executes"]} />
      </div>
    );
  return (
    <div className="p-5">
      <Box title="React frontend" lines={["dashboard", "relay health", "charts"]} />
      <Arrow label="REST / WebSocket" />
      <Box accent title="Go backend" lines={["price feeds", "arb engine", "IBC monitor", "event bus", "WS broadcast"]} />
      <Arrow />
      <div className="grid grid-cols-2 gap-2">
        <Box title="TimescaleDB" lines={["history"]} />
        <Box title="Redis" lines={["cache"]} />
      </div>
    </div>
  );
}

export function ProjectMedia({ m, shots }: { m: Media; shots?: { src: string; alt: string }[] }) {
  return (
    <figure>
      {m.kind === "image" && (
        <a href={m.src} target="_blank" rel="noreferrer" className="block cursor-zoom-in">
        <Frame light={m.light}>
          <img src={m.src} alt={m.alt} loading="lazy" decoding="async" className="block h-auto w-full" />
        </Frame>
        </a>
      )}
      {m.kind === "video" && (
        <Frame>
          <DemoVideo m={m} />
        </Frame>
      )}
      {m.kind === "diagram" && (
        <Frame>
          <Diagram which={m.diagram} />
        </Frame>
      )}
      {shots && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {shots.map((s) => (
            <a key={s.src} href={s.src} target="_blank" rel="noreferrer" className="group block">
              <Frame className="transition-colors group-hover:border-bone/25">
                <img src={s.src} alt={s.alt} loading="lazy" decoding="async" className="block aspect-[16/10] w-full object-cover object-top" />
              </Frame>
            </a>
          ))}
        </div>
      )}
      <figcaption className="mt-2 font-mono text-[11px] text-faint">{m.caption}</figcaption>
    </figure>
  );
}
