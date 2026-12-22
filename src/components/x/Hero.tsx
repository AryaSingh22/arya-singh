import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight, Github, Mail, MapPin } from "lucide-react";
import { profile } from "@/content/site";
import { canWebGL, useIST } from "./lib";
import { formatDate, milestones } from "@/content/milestones";
import { Timeline } from "./Timeline";
import { height, scalePositions, spine, width } from "./dragon";

const ChainScene = lazy(() => import("./ChainScene"));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

function SkySerpent() {
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage);
  const [gl, setGl] = useState(false);
  const [ready, setReady] = useState(false);
  const [selected, select] = useState(milestones.length - 1);
  useEffect(() => {
    setGl(canWebGL());
  }, []);

  return (
    <figure className="mx-auto w-full max-w-[540px] min-w-0">
      <div ref={stage} className="sky" data-ready={ready} role="group" aria-label="Select a milestone on the dragon, from tail to head">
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
        {gl && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <div className="absolute inset-0" data-scene>
                <ChainScene active={inView} stage={stage} onReady={() => setReady(true)} />
              </div>
            </Suspense>
          </SceneBoundary>
        )}
        <img className="pointer-events-none absolute inset-0 w-full" src="/work/serpent.webp" alt="" />
        {milestones.map((item, i) => {
          const [x, y] = spine(scalePositions[i]);
          return (
            <button key={item.date + item.title} className="milestone-scale"
              aria-label={`${formatDate(item.date)} · ${item.kind} · ${item.title}`}
              aria-pressed={selected === i} data-kind={item.kind}
              onMouseEnter={() => select(i)} onClick={() => select(i)} onFocus={() => select(i)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const step = event.key === "ArrowRight" ? 1 : -1;
                const next = (i + step + milestones.length) % milestones.length;
                stage.current?.querySelectorAll<HTMLButtonElement>(".milestone-scale")[next]?.focus();
              }}
              style={{ left: `${100 * x / width}%`, top: `${100 * y / height}%` }} />
          );
        })}
      </div>
      <Timeline selected={selected} select={select} />
    </figure>
  );
}

export function Hero() {
  const time = useIST();
  return (
    <section id="top" aria-labelledby="hero-title"
      className="mx-auto grid max-w-6xl items-center gap-5 px-5 pb-10 pt-24 md:grid-cols-[1fr_1.08fr] md:gap-4 md:px-8 md:pb-10 md:pt-24">
      <div>
        <p className="label flex items-center gap-3 !text-signal">
          <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_10px_#60ebbe]" aria-hidden />
          Open to protocol roles
        </p>
        <h1 id="hero-title" className="mt-6 text-[clamp(3.25rem,5.6vw,4.75rem)] font-medium leading-[1.04] tracking-[-0.055em]">
          {profile.name}
        </h1>
        <p className="mt-3 text-base tracking-tight text-dim lg:text-lg">{profile.role}</p>
        <p className="mt-6 max-w-[26ch] text-balance text-[22px] leading-[1.3] tracking-[-0.015em] lg:text-[27px]">{profile.headline}</p>
        <p className="mt-4 max-w-[45ch] text-[15px] leading-[1.7] text-dim lg:text-base">{profile.line}</p>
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
      <SkySerpent />
    </section>
  );
}
