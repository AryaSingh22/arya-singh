import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { about, alsoBuilt, education, now, profile, projects, stack, upstream, upstreamMore, work } from "@/content/site";
import { Marquee } from "./Marquee";
import { RollText } from "./RollText";
import { WipeLines } from "./Wipe";
import { easeOut, hex, useDesktop, useIST } from "./lib";
import { cn } from "@/lib/utils";

function FadeUp({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: easeOut, delay }}
    >
      {children}
    </motion.div>
  );
}

function Heading({ n, a, b, id }: { n: string; a: string; b: string; id: string }) {
  return (
    <div className="mb-12 md:mb-20">
      <p className="label mb-5">[{n}]</p>
      <h2 id={id} className="display text-[19vw] md:text-[11vw]">
        <WipeLines lines={[a, <span className="outline-text">{b}</span>]} />
      </h2>
    </div>
  );
}

/* ---------- 01 About ---------- */

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-4 pt-32 md:px-6 md:pt-48">
      <p className="label mb-8">[01] About</p>
      <h2 id="about-title" className="display text-[10.5vw] md:text-[7vw]">
        <WipeLines
          lines={[
            "I build the parts",
            "of a chain that other",
            "people build on,",
            <>
              and I&rsquo;d rather <span className="text-signal">prove</span>
            </>,
            "than promise.",
          ]}
        />
      </h2>
      <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12">
        <FadeUp className="md:col-span-5 md:col-start-6">
          <div className="space-y-5 text-lg leading-relaxed text-dim md:text-xl">
            {about.map((p) => (
              <p key={p.slice(0, 16)}>{p}</p>
            ))}
          </div>
        </FadeUp>
        <FadeUp className="md:col-span-2 md:col-start-11" delay={0.1}>
          <p className="label">Education</p>
          <p className="mt-3 text-sm leading-relaxed">{education.degree}</p>
          <p className="mt-1 font-mono text-xs text-dim">
            {education.school} · {education.period}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}

/* ---------- Now strip ---------- */

export function NowStrip() {
  return (
    <section aria-label="What I'm doing now" className="relative -left-[5vw] mt-32 w-[110vw] -rotate-2 bg-signal py-4 text-void md:mt-48 md:py-6">
      <h2 className="sr-only">Now</h2>
      <Marquee
        items={now.map((n) => `Now: ${n}`)}
        speed={55}
        itemClassName="display text-[9vw] md:text-[4.2vw]"
        sep="●"
        className="[&_.text-signal]:text-void"
      />
    </section>
  );
}

/* ---------- 02 Upstream: pinned horizontal chain of PR blocks ---------- */

function PRCard({ u, i, prev }: { u: (typeof upstream)[number]; i: number; prev?: number }) {
  const n = u.prs[0];
  const url = `https://github.com/${u.repo}/pull/${n}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group relative flex h-[62svh] max-h-[560px] min-h-[380px] w-[82vw] shrink-0 snap-start flex-col justify-between rounded-2xl border border-line bg-slab p-6 transition-colors duration-500 hover:border-signal md:w-[34vw] md:p-8 lg:w-[30vw]"
    >
      <div className="flex items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
        <span>Block {String(i + 1).padStart(2, "0")}</span>
        <span className="text-right">{prev ? `parent #${prev}` : "genesis"}</span>
      </div>
      <div>
        <p className="font-mono text-sm text-dim">{u.repo}</p>
        <p className="display mt-2 text-[22vw] text-bone transition-colors duration-500 group-hover:text-signal md:text-[8.5vw] lg:text-[7vw]">#{n}</p>
      </div>
      <div>
        <p className="text-[15px] leading-relaxed text-bone/85 md:text-base">{u.what}</p>
        <div className="mt-6 flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          <span>0x{hex(u.repo + n, 12)}</span>
          <span className="flex items-center gap-2 text-dim group-hover:text-signal">
            {u.draft && <span className="rounded-full border border-line px-2 py-0.5">draft</span>}
            <RollText text="Open PR ↗" />
          </span>
        </div>
      </div>
      {/* link to the next block */}
      <span aria-hidden className="absolute -right-[33px] top-1/2 hidden h-px w-8 bg-signal/50 md:block" />
    </a>
  );
}

function MoreCard() {
  return (
    <div className="flex h-[62svh] max-h-[560px] min-h-[380px] w-[82vw] shrink-0 snap-start flex-col justify-between rounded-2xl bg-signal p-6 text-void md:w-[34vw] md:p-8 lg:w-[30vw]">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em]">Pending · opened recently</p>
      <ul className="space-y-3">
        {upstreamMore.map((m) => (
          <li key={m.repo}>
            <a href={`https://github.com/${m.repo}/pull/${m.pr}`} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-4 border-b border-void/20 pb-3">
              <span className="font-mono text-sm">{m.repo}</span>
              <span className="display text-3xl md:text-4xl">
                <RollText text={`#${m.pr}`} className="[&_.text-signal]:text-bone" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <a href={profile.links[0].href} target="_blank" rel="noreferrer" className="group font-mono text-xs uppercase tracking-[0.14em]">
        <RollText text="All of it on GitHub ↗" className="[&_.text-signal]:text-bone" />
      </a>
    </div>
  );
}

function Track({ x, innerRef }: { x?: MotionValue<number>; innerRef?: React.Ref<HTMLDivElement> }) {
  return (
    <motion.div ref={innerRef} style={x ? { x } : undefined} className="flex w-max gap-8 px-4 md:px-6">
      {upstream.map((u, i) => (
        <PRCard key={u.repo + u.prs[0]} u={u} i={i} prev={i ? upstream[i - 1].prs[0] : undefined} />
      ))}
      <MoreCard />
    </motion.div>
  );
}

export function UpstreamSection() {
  const desktop = useDesktop();
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (track.current) setDist(Math.max(0, track.current.offsetWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [desktop]);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const x = useSpring(raw, { stiffness: 140, damping: 30, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="upstream" aria-labelledby="upstream-title" className="mt-40 md:mt-56">
      <div className="px-4 md:px-6">
        <Heading n="02" a="Upstream" b="commits" id="upstream-title" />
        <FadeUp className="-mt-6 mb-12 grid gap-6 md:-mt-10 md:grid-cols-12">
          <p className="text-lg leading-relaxed text-dim md:col-span-5 md:text-xl">
            Pull requests to code I don&rsquo;t own: chain infrastructure, validator clients and cryptography libraries. Each one points at the one before it.
          </p>
        </FadeUp>
      </div>

      {desktop ? (
        <div ref={wrap} style={{ height: `calc(100vh + ${dist}px)` }} className="relative">
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
            <Track x={x} innerRef={track} />
            <div className="mx-6 mt-10 h-px bg-line">
              <motion.div className="h-px bg-signal" style={{ width: bar }} />
            </div>
          </div>
        </div>
      ) : (
        <div className="snap-x snap-mandatory overflow-x-auto pb-6 [scrollbar-width:none]">
          <Track />
        </div>
      )}
    </section>
  );
}

/* ---------- 03 Built: stacked cards ---------- */

function ProjectCard({ p, i, total, progress }: { p: (typeof projects)[number]; i: number; total: number; progress: MotionValue<number> }) {
  const loud = i === 0;
  const scale = useTransform(progress, [i / total, 1], [1, 1 - (total - i) * 0.035]);
  const dim = useTransform(progress, [i / total, 1], [0, (total - i) * 0.07]);
  return (
    <div className="lg:sticky lg:h-[86vh]" style={{ top: `calc(7vh + ${i * 22}px)` }}>
      <motion.article
        style={{ scale }}
        className={cn(
          "relative flex h-full origin-top flex-col justify-between gap-10 overflow-hidden rounded-3xl border p-6 md:p-10",
          loud ? "border-signal bg-signal text-void" : "border-line bg-slab text-bone",
        )}
      >
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
        <span
          aria-hidden
          className={cn(
            "display pointer-events-none absolute -bottom-[0.06em] right-4 select-none text-[44vw] leading-none text-transparent md:right-8 md:text-[26vw]",
            loud ? "[-webkit-text-stroke:1.5px_hsl(var(--void)/0.28)]" : "[-webkit-text-stroke:1px_hsl(var(--bone)/0.12)]",
          )}
        >
          {String(i + 1).padStart(2, "0")}
        </span>
        <div className="relative flex flex-wrap items-start justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em]">
          <span>
            {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <span className={loud ? "" : "text-dim"}>
            {p.kind} · {p.year}
          </span>
        </div>
        <h3 className="display relative text-[17vw] md:text-[10vw] lg:text-[8.6vw]">{p.name}</h3>
        <div className="relative grid gap-8 md:grid-cols-12 md:items-end">
          <p className={cn("text-base leading-relaxed md:col-span-6 md:text-lg", loud ? "text-void/80" : "text-bone/80")}>{p.summary}</p>
          <div className="flex flex-wrap gap-2 md:col-span-4 md:col-start-7">
            {p.stack.map((s) => (
              <span key={s} className={cn("chip", loud && "border-void/30 text-void")}>
                {s}
              </span>
            ))}
            {p.status && <span className={cn("chip", loud ? "border-void bg-void text-signal" : "border-signal/40 text-signal")}>{p.status}</span>}
          </div>
          <div className="md:col-span-2 md:justify-self-end">
            {p.href ? (
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  "group inline-flex h-12 items-center rounded-full px-5 font-mono text-xs uppercase tracking-[0.14em]",
                  loud ? "bg-void text-bone" : "bg-bone text-void",
                )}
              >
                <RollText text="View code ↗" className={loud ? "" : "[&_.text-signal]:text-void"} />
              </a>
            ) : (
              <span className="font-mono text-xs uppercase tracking-[0.14em] opacity-60">Private for now</span>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function Built() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section id="built" aria-labelledby="built-title" className="mt-40 px-4 md:mt-56 md:px-6">
      <Heading n="03" a="Things" b="I built" id="built-title" />
      <div ref={ref} className="space-y-6 lg:space-y-[14vh]">
        {projects.map((p, i) => (
          <ProjectCard key={p.name} p={p} i={i} total={projects.length} progress={scrollYProgress} />
        ))}
      </div>
      <FadeUp className="mt-24 grid gap-8 md:grid-cols-12">
        <p className="label md:col-span-3">Earlier, mostly EVM</p>
        <ul className="grid gap-x-10 md:col-span-9 md:grid-cols-2">
          {alsoBuilt.map((a) => (
            <li key={a.name}>
              <a href={a.href} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-4 border-b border-line py-4">
                <span className="text-lg">
                  <RollText text={a.name} />
                </span>
                <span className="text-right font-mono text-xs text-dim">{a.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </FadeUp>
    </section>
  );
}

/* ---------- 04 Work ---------- */

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="mt-40 px-4 md:mt-56 md:px-6">
      <Heading n="04" a="Where" b="I've worked" id="work-title" />
      <ol className="border-t border-line">
        {work.map((j, i) => (
          <FadeUp key={j.org} delay={i * 0.05}>
            <li className="group grid gap-6 border-b border-line py-10 transition-colors duration-500 hover:bg-slab md:grid-cols-12 md:px-4 md:py-14">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-dim md:col-span-3">{j.period}</p>
              <div className="md:col-span-4">
                <h3 className="display text-5xl transition-colors duration-500 group-hover:text-signal md:text-6xl">{j.org}</h3>
                <p className="mt-3 text-base">{j.role}</p>
                <p className="mt-1 font-mono text-xs text-dim">{j.context}</p>
              </div>
              <div className="md:col-span-5">
                <ul className="space-y-3 text-[15px] leading-relaxed text-bone/80">
                  {j.points.map((pt) => (
                    <li key={pt.slice(0, 24)} className="flex gap-3">
                      <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-signal" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {j.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          </FadeUp>
        ))}
      </ol>
    </section>
  );
}

/* ---------- 05 Stack ---------- */

export function Stack() {
  const all = stack.flatMap((s) => s.tools);
  const half = Math.ceil(all.length / 2);
  return (
    <section id="stack" aria-labelledby="stack-title" className="mt-40 md:mt-56">
      <div className="px-4 md:px-6">
        <p className="label mb-5">[05]</p>
        <h2 id="stack-title" className="sr-only">
          Stack
        </h2>
      </div>
      <div aria-hidden className="space-y-2">
        <Marquee items={all.slice(0, half)} speed={60} itemClassName="display text-[14vw] md:text-[8vw]" />
        <Marquee items={all.slice(half)} speed={70} reverse itemClassName="display outline-text text-[14vw] md:text-[8vw]" />
      </div>
      <dl className="mt-16 grid gap-8 px-4 sm:grid-cols-2 md:px-6 lg:grid-cols-5">
        {stack.map((s, i) => (
          <FadeUp key={s.chain} delay={i * 0.05}>
            <dt className="label border-t border-line pt-4 text-bone">{s.chain}</dt>
            <dd className="mt-4 space-y-1.5 font-mono text-[13px] text-dim">
              {s.tools.map((t) => (
                <div key={t}>{t}</div>
              ))}
            </dd>
          </FadeUp>
        ))}
      </dl>
    </section>
  );
}

/* ---------- 06 Contact + footer ---------- */

function MagneticButton({ href, children }: { href: string; children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 14 });
  const y = useSpring(my, { stiffness: 180, damping: 14 });
  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x, y }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - (r.left + r.width / 2)) * 0.25);
        my.set((e.clientY - (r.top + r.height / 2)) * 0.25);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="group grid h-44 w-44 shrink-0 place-items-center rounded-full bg-signal text-void transition-[width,height] duration-500 md:h-56 md:w-56"
    >
      {children}
    </motion.a>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const time = useIST();
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative mt-40 overflow-hidden border-t border-line px-4 pb-6 pt-24 md:mt-56 md:px-6 md:pt-32">
      <p className="label mb-8">[06] Contact</p>
      <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="contact-title" className="display text-[17vw] md:text-[11vw]">
          <WipeLines lines={["Let's build", <span className="text-signal">the base</span>, "layer."]} />
        </h2>
        <MagneticButton href={`mailto:${profile.email}`}>
          <span className="text-center font-mono text-xs uppercase tracking-[0.16em]">
            <RollText text="Email me" className="[&_.text-signal]:text-bone" />
          </span>
        </MagneticButton>
      </div>

      <div className="mt-20 grid gap-10 border-t border-line pt-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label">Write to</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <a href={`mailto:${profile.email}`} className="group text-xl md:text-2xl">
              <RollText text={profile.email} />
            </a>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(profile.email).then(() => setCopied(true));
              }}
              className="chip hover:border-signal hover:text-signal"
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email copied" : ""}
            </span>
          </div>
        </div>
        <ul className="space-y-3 md:col-span-4">
          {profile.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-4 border-b border-line pb-3">
                <span className="display text-3xl">
                  <RollText text={l.label} />
                </span>
                <span className="font-mono text-xs text-dim">{l.handle} ↗</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="md:col-span-3 md:text-right">
          <p className="label">Local time</p>
          <p className="display mt-2 text-5xl">{time}</p>
          <p className="mt-1 font-mono text-xs text-dim">India · IST</p>
        </div>
      </div>

      <div className="mt-20 flex flex-col gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-faint md:flex-row md:items-center md:justify-between">
        <span>© {new Date().getFullYear()} Arya Singh</span>
        <span>React Three Fiber · Framer Motion · Lenis · Anton & Geist</span>
        <a href="#top" className="group text-dim">
          <RollText text="Back to top ↑" />
        </a>
      </div>
    </footer>
  );
}
