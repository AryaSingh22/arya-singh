import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { profile } from "@/content/site";
import { ChainFallback } from "./ChainFallback";
import { canWebGL, easeOut, useIST, useReducedMotion } from "./lib";

// three.js loads after the page is up, so first paint stays light
const ChainProp = lazy(() => import("./ChainScene"));

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: easeOut, delay },
});

export function Hero() {
  const prop = useRef<HTMLDivElement>(null);
  const inView = useInView(prop);
  const still = useReducedMotion();
  const [gl, setGl] = useState<boolean | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const onHover = useCallback((l: string | null) => setHover(l), []);
  const time = useIST();

  useEffect(() => setGl(canWebGL()), []);

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="mx-auto grid max-w-6xl items-center gap-6 px-5 pb-16 pt-28 md:grid-cols-[1.2fr_1fr] md:gap-10 md:px-8 md:pb-24 md:pt-40"
    >
      <div>
        <motion.p {...rise(0)} className="label flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-signal" aria-hidden />
          Open to protocol roles
        </motion.p>
        <motion.h1 {...rise(0.08)} id="hero-title" className="mt-6 text-[40px] font-medium leading-[1.05] tracking-[-0.025em] md:text-[54px]">
          {profile.name}
        </motion.h1>
        <motion.p {...rise(0.14)} className="mt-3 text-lg text-dim md:text-xl">
          {profile.role}
        </motion.p>
        <motion.p {...rise(0.2)} className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-dim">
          {profile.line}
        </motion.p>
        <motion.div {...rise(0.26)} className="mt-8 flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex h-10 items-center rounded-full bg-bone px-5 text-sm font-medium text-void transition-opacity hover:opacity-85"
          >
            Email me
          </a>
          <a
            href={profile.links[0].href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center rounded-full border border-line px-5 text-sm text-bone transition-colors hover:border-bone/40"
          >
            GitHub ↗
          </a>
        </motion.div>
        <motion.p {...rise(0.32)} className="mt-10 font-mono text-xs text-faint">
          {profile.chains.join(" · ")} · India · {time} IST
        </motion.p>
      </div>

      <figure className="relative mx-auto w-full max-w-[300px] md:max-w-[420px] md:justify-self-end">
        <div ref={prop} className="aspect-square w-full">
          {gl === true && (
            <Suspense fallback={null}>
              <ChainProp active={inView} still={still} onHover={onHover} />
            </Suspense>
          )}
          {gl === false && <ChainFallback />}
        </div>
        <figcaption className="mt-1 h-4 text-center font-mono text-[11px] text-faint" aria-hidden>
          {hover ?? (gl ? "The glowing scales are my upstream PRs" : "")}
        </figcaption>
      </figure>
    </section>
  );
}
