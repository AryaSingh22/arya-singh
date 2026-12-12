import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { profile } from "@/content/site";
import { ChainFallback } from "./ChainFallback";
import { canWebGL, ease, useIST, useReducedMotion } from "./lib";

// three.js only loads once the page is up, so first paint stays light
const ChainScene = lazy(() => import("./ChainScene"));

function Letters({ word, ready, delay, className }: { word: string; ready: boolean; delay: number; className?: string }) {
  return (
    <span className={`flex overflow-hidden ${className ?? ""}`} aria-hidden>
      {Array.from(word).map((c, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "105%" }}
          animate={ready ? { y: 0 } : undefined}
          transition={{ duration: 1, ease, delay: delay + i * 0.06 }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const still = useReducedMotion();
  const [gl, setGl] = useState<boolean | null>(null);
  const time = useIST();

  useEffect(() => setGl(canWebGL()), []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => (progress.current = v));
  const left = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden" aria-labelledby="hero-title">
      <h1 id="hero-title" className="sr-only">
        {profile.name}, {profile.role}
      </h1>

      {/* the name sits behind the chain, so blocks pass in front of it */}
      <div className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-center px-3 md:px-6">
        <motion.div style={{ x: left }}>
          <Letters word="ARYA" ready={ready} delay={0.05} className="display text-[34vw] leading-[0.8] pt-[0.04em] pb-[0.1em] -mb-[0.1em] md:text-[26vw]" />
        </motion.div>
        <motion.div style={{ x: right }} className="self-end">
          <Letters word="SINGH" ready={ready} delay={0.2} className="display text-[34vw] leading-[0.8] pt-[0.04em] pb-[0.1em] -mb-[0.1em] text-transparent [-webkit-text-stroke:1.5px_hsl(var(--bone)/0.5)] md:text-[26vw]" />
        </motion.div>
      </div>

      <motion.div
        className="absolute inset-0 z-10"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1.2, delay: 0.3 }}
      >
        {gl === true && (
          <Suspense fallback={null}>
            <ChainScene progress={progress} active={inView} still={still} />
          </Suspense>
        )}
        {gl === false && <ChainFallback />}
      </motion.div>

      <motion.div
        style={{ opacity: fade }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 grid grid-cols-2 items-end gap-4 p-4 md:grid-cols-3 md:p-6"
      >
        <motion.div initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, delay: 0.7, ease }}>
          <p className="max-w-[22ch] text-[15px] leading-snug md:text-lg">{profile.role}</p>
          <p className="label mt-2">{profile.chains.join(" · ")}</p>
        </motion.div>
        <motion.p
          className="label hidden justify-self-center md:block"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : undefined}
          transition={{ delay: 1.2 }}
        >
          {gl ? "Each block is a PR · click one" : "Scroll"}
        </motion.p>
        <motion.div
          className="justify-self-end text-right"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, delay: 0.8, ease }}
        >
          <p className="label">India · {time} IST</p>
          <p className="label mt-2 flex items-center justify-end gap-2 text-bone">
            <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-signal" aria-hidden />
            Open to protocol roles
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}
