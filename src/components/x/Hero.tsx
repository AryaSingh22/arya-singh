import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Github, GitPullRequest, Mail, MapPin } from "lucide-react";
import { profile } from "@/content/site";
import { canWebGL, useIST, useReducedMotion } from "./lib";
import { height, PRS, scalePositions, spine, width } from "./dragon";

const ChainScene = lazy(() => import("./ChainScene"));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function SkySerpent({ paused }: { paused: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage);
  const still = useReducedMotion();
  const [gl, setGl] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, select] = useState(0);
  const current = PRS[selected];
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setGl(canWebGL());
  }, [still]);

  return (
    <figure className="mx-auto w-full max-w-[540px] min-w-0">
      <div ref={stage} className="sky" data-ready={ready && !still} aria-label="Sky serpent with links to nine pull requests">
        <svg viewBox="0 0 520 420" className="absolute inset-0 w-full" aria-hidden>
          <g stroke="currentColor" fill="none" className="text-signal/20">
            <circle cx="260" cy="210" r="190" strokeDasharray="1 6" />
            <circle cx="260" cy="210" r="159" strokeOpacity=".45" />
            <ellipse cx="260" cy="210" rx="253" ry="101" transform="rotate(-23 260 210)" strokeOpacity=".6" />
          </g>
          {Array.from({ length: 58 }, (_, i) => (
            <circle key={i} cx={22 + (i * 173) % 476} cy={16 + (i * i * 23) % 390} r={i % 4 ? 0.8 : 1.6}
              fill="#9debd1" opacity={i % 3 ? 0.4 : 0.8} />
          ))}
          {[[72,84],[400,54],[485,225],[66,321],[283,286]].map(([x,y]) => (
            <path key={x} transform={`translate(${x} ${y})`} fill="#d6f9e7" d="M0-6L1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>
          ))}
        </svg>
        {gl && !still && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <div className="absolute inset-0" data-scene>
                <ChainScene active={inView && !paused} stage={stage} onReady={() => setReady(true)} />
              </div>
            </Suspense>
          </SceneBoundary>
        )}
        <img className="pointer-events-none absolute inset-0 w-full" src="/work/serpent.webp" alt="" />
        {PRS.map((pr, i) => {
          const [x, y] = spine(scalePositions[i]);
          return (
            <a key={pr.url} className="pr-scale" href={pr.url} target="_blank" rel="noreferrer"
              aria-label={`${pr.label}. ${pr.what}`} data-active={selected === i}
              onMouseEnter={() => select(i)} onFocus={() => select(i)}
              style={{ left: `${100 * x / width}%`, top: `${100 * y / height}%` }} />
          );
        })}
      </div>
      <figcaption className="mx-auto flex max-w-[440px] items-center justify-between gap-1 text-xs">
        <button className="step" aria-label="Previous pull request" onClick={() => select((selected + PRS.length - 1) % PRS.length)}>
          <ChevronLeft size={16} />
        </button>
        <div aria-live="polite" className="min-w-0 text-center">
          <a className="inline-flex max-w-full items-center gap-2 font-mono text-bone transition-colors hover:text-signal"
            href={current.url} target="_blank" rel="noreferrer" title={current.what}>
            <GitPullRequest size={14} className="shrink-0 text-signal" />
            <span className="break-all">{current.label}</span>
            <ArrowUpRight size={14} className="shrink-0" />
          </a>
        </div>
        <button className="step" aria-label="Next pull request" onClick={() => select((selected + 1) % PRS.length)}>
          <ChevronRight size={16} />
        </button>
      </figcaption>
      <p className="mx-auto mt-1 min-h-[3em] max-w-[46ch] text-center text-[13px] leading-normal text-dim">{current.what}</p>
    </figure>
  );
}

export function Hero({ paused }: { paused: boolean }) {
  const time = useIST();
  return (
    <section id="top" aria-labelledby="hero-title"
      className="mx-auto grid max-w-6xl items-center gap-5 px-5 pb-12 pt-28 md:grid-cols-[1fr_1.08fr] md:gap-4 md:px-8 md:pb-16 md:pt-28">
      <div>
        <p className="label flex items-center gap-3 !text-signal">
          <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_10px_#60ebbe]" aria-hidden />
          Open to protocol roles
        </p>
        <h1 id="hero-title" className="mt-6 text-[clamp(3.25rem,5.6vw,4.75rem)] font-medium leading-[1.04] tracking-[-0.055em]">
          {profile.name}
        </h1>
        <p className="mt-3 text-lg tracking-tight text-bone/90 lg:text-2xl">{profile.role}</p>
        <p className="mt-5 max-w-[45ch] text-[15px] leading-[1.7] text-dim lg:text-base">{profile.line}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="hero-button bg-signal text-void hover:bg-bone">
            <Mail size={16} /> Email me
          </a>
          <a href={profile.links[0].href} target="_blank" rel="noreferrer" className="hero-button border border-line hover:border-signal">
            <Github size={16} /> GitHub <ArrowUpRight size={14} />
          </a>
        </div>
        <p className="mt-7 flex items-center gap-2 font-mono text-xs text-faint">
          <MapPin size={13} /> {profile.location} · {time} IST
        </p>
      </div>
      <SkySerpent paused={paused} />
    </section>
  );
}
