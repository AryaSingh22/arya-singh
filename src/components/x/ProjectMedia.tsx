import { useEffect, useRef } from "react";
import type { Media } from "@/content/site";
import { useReducedMotion } from "./lib";

/*
  Visuals for the projects: real screenshots and a screen recording from
  Arya's repos, and small diagrams redrawn from each repo's own README.
*/

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="overflow-hidden border-2 border-ink bg-white">{children}</div>
);

export function DemoVideo({ media, className = "aspect-[960/640]" }: { media: Extract<Media, { kind: "video" }>; className?: string }) {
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
      className={`block w-full object-cover object-top ${className}`}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="metadata"
      controls
      aria-label={media.alt}
    >
      <source src={media.webm} type="video/webm" />
      <source src={media.src} type="video/mp4" />
    </video>
  );
}

const Box = ({ title, lines, accent }: { title: string; lines: string[]; accent?: boolean }) => (
  <div className={`border-2 border-ink px-4 py-3 ${accent ? "bg-gold" : "bg-paper"}`}>
    <p className="font-bold">{title}</p>
    <p className="text-base leading-snug">{lines.join(", ")}</p>
  </div>
);

const Arrow = ({ label }: { label?: string }) => (
  <div className="flex items-center justify-center gap-2 py-1 font-mono text-sm text-mute" aria-hidden>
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

export function ProjectMedia({ media, shots }: { media: Media; shots?: { src: string; alt: string }[] }) {
  return (
    <figure>
      {media.kind === "image" && (
        <a href={media.src} target="_blank" rel="noreferrer" className="block cursor-zoom-in">
          <Frame><img src={media.src} alt={media.alt} loading="lazy" decoding="async" className="block h-auto w-full" /></Frame>
        </a>
      )}
      {media.kind === "video" && <Frame><DemoVideo media={media} className="aspect-[960/704]" /></Frame>}
      {media.kind === "diagram" && <Frame><Diagram which={media.diagram} /></Frame>}
      {shots && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {shots.map((shot) => (
            <a key={shot.src} href={shot.src} target="_blank" rel="noreferrer" className="block cursor-zoom-in">
              <Frame><img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" className="block aspect-[16/10] w-full object-cover object-top" /></Frame>
            </a>
          ))}
        </div>
      )}
      <figcaption className="mt-2 text-base text-mute">{media.caption}</figcaption>
    </figure>
  );
}
