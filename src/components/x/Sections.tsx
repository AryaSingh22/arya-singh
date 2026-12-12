import { ArrowUpRight, ChevronDown, GitMerge, GitPullRequest } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { about, alsoBuilt, education, now, profile, projects, stack, upstream, work } from "@/content/site";
import { easeOut, useIST } from "./lib";
import { ProjectMedia } from "./ProjectMedia";
import { cn } from "@/lib/utils";

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: easeOut, delay }}
    >
      {children}
    </motion.div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-6xl px-5 md:px-8">
      <div className="grid gap-6 border-t border-line py-12 md:grid-cols-[136px_minmax(0,1fr)] md:gap-9 md:py-16">
        <h2 id={`${id}-title`} className="label md:pt-1">
          {title}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/* ---------- About + now ---------- */

export function About() {
  return (
    <Section id="about" title="About">
      <Reveal>
        <p className="max-w-[34ch] text-2xl leading-snug tracking-[-0.015em] md:text-[28px]">
          I care about what happens when a node restarts, a transaction fails or a credential expires.
        </p>
      </Reveal>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_220px]">
        <Reveal className="max-w-[62ch] space-y-4 text-[15px] leading-relaxed text-dim md:text-base">
          {about.map((p) => (
            <p key={p.slice(0, 16)}>{p}</p>
          ))}
        </Reveal>
        <Reveal delay={0.05}>
          <p className="label">Education</p>
          <p className="mt-3 text-sm leading-relaxed">{education.degree}</p>
          <p className="mt-1 font-mono text-xs text-dim">
            {education.school} · {education.period}
          </p>
        </Reveal>
      </div>
      <Reveal className="mt-12">
        <p className="label">Now</p>
        <ul className="mt-4 space-y-2.5 text-[15px]">
          {now.map((n) => (
            <li key={n} className="flex gap-3">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-signal" aria-hidden />
              <span className="first-letter:uppercase">{n}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

/* ---------- Upstream ---------- */

export function Upstream() {
  const [expanded, setExpanded] = useState(false);
  const featured = 5;
  return (
    <Section id="upstream" title="Open source">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xl font-medium tracking-tight md:text-2xl">Upstream contributions</p>
        <a className="shrink-0 text-sm text-dim hover:text-signal" href="https://github.com/search?q=is%3Apr+author%3AAryaSingh22+-user%3AAryaSingh22&type=pullrequests" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </div>
      <ul id="pull-requests" className="mt-5 divide-y divide-line border-y border-line">
        {upstream.slice(0, expanded ? upstream.length : featured).map(({ repo, pr, merged, what }) => (
          <li key={repo + pr}>
            <a href={`https://github.com/${repo}/pull/${pr}`} target="_blank" rel="noreferrer"
              className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-5 lg:grid-cols-[250px_1fr_auto]">
              <span className="flex min-w-0 items-center gap-2 font-mono text-[13px]">
                {merged ? <GitMerge size={16} className="shrink-0 text-signal" /> : <GitPullRequest size={16} className="shrink-0 text-dim" />}
                <span className="break-words">{repo} <span className="text-dim">#{pr}</span></span>
              </span>
              <span className="col-span-2 text-[15px] leading-relaxed text-dim group-hover:text-bone lg:col-span-1">{what}</span>
              <span className="col-start-2 row-start-1 flex items-center gap-3 text-faint group-hover:text-signal lg:col-start-auto lg:row-start-auto">
                {merged && <span className="font-mono text-xs text-signal">Merged</span>}
                <ArrowUpRight size={16} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <button className="mt-5 flex items-center gap-2 py-2 text-sm text-dim hover:text-signal" aria-expanded={expanded}
        aria-controls="pull-requests" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Show fewer pull requests" : `View all ${upstream.length} pull requests`}
        <ChevronDown size={15} className={expanded ? "rotate-180" : ""} />
      </button>
    </Section>
  );
}

/* ---------- Projects ---------- */

export function Built() {
  return (
    <Section id="built" title="Projects">
      <div className="divide-y divide-line border-y border-line">
        {projects.map((p) => (
          <Reveal key={p.name}>
            <article
              className={cn(
                "grid gap-6 py-10 md:gap-10",
                p.media ? "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : "md:grid-cols-[minmax(0,1fr)]",
              )}
            >
              {p.media && <ProjectMedia m={p.media} shots={p.shots} />}
              <div className="flex flex-col">
                <p className="font-mono text-[11px] text-faint">
                  {p.kind} · {p.year}
                </p>
                <h3 className="mt-3 text-xl font-medium tracking-tight">{p.name}</h3>
                <p className="mt-2 max-w-prose text-[14px] leading-relaxed text-dim">{p.summary}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-[13px]">
                  <span className={cn("mr-auto font-mono text-[11px]", p.status ? "text-signal/80" : "text-faint")}>{p.status ?? ""}</span>
                  {p.demo && <a className="text-signal hover:underline" href={p.demo.href} target="_blank" rel="noreferrer">{p.demo.label} ↗</a>}
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noreferrer" className="shrink-0 text-dim transition-colors hover:text-bone">
                      GitHub ↗
                    </a>
                  ) : (
                    <span className="shrink-0 text-faint">Private for now</span>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-12">
        <p className="label">More projects</p>
        <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
          {alsoBuilt.map((a) => (
            <li key={a.name}>
              <a href={a.href} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between gap-4 border-b border-line py-3">
                <span className="text-[15px] transition-colors group-hover:text-signal">{a.name}</span>
                <span className="text-right font-mono text-[11px] text-faint">{a.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

/* ---------- Work ---------- */

export function Work() {
  return (
    <Section id="work" title="Work">
      <ol className="space-y-12">
        {work.map((j) => (
          <Reveal key={j.org}>
            <li className="grid gap-3 md:grid-cols-[160px_1fr] md:gap-8">
              <p className="font-mono text-xs text-faint md:pt-1">{j.period}</p>
              <div>
                <h3 className="text-lg font-medium tracking-tight">
                  {j.role} <span className="text-dim">· {j.org}</span>
                </h3>
                <p className="mt-1 font-mono text-xs text-faint">{j.context}</p>
                <ul className="mt-4 max-w-[64ch] space-y-2 text-[14px] leading-relaxed text-dim">
                  {j.points.map((pt) => (
                    <li key={pt.slice(0, 24)} className="flex gap-3">
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-faint" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {j.tags.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Stack ---------- */

export function Stack() {
  return (
    <Section id="stack" title="Stack">
      <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {stack.map((s, i) => (
          <Reveal key={s.chain} delay={i * 0.04}>
            <dt className="text-sm font-medium">{s.chain}</dt>
            <dd className="mt-3 space-y-1.5 font-mono text-[12.5px] text-dim">
              {s.tools.map((t) => (
                <div key={t}>{t}</div>
              ))}
            </dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  );
}

/* ---------- Contact + footer ---------- */

export function Contact() {
  const [copied, setCopied] = useState(false);
  const time = useIST();
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <footer id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl px-5 md:px-8">
      <div className="grid gap-8 border-t border-line py-16 md:grid-cols-[180px_1fr] md:gap-12 md:py-24">
        <h2 id="contact-title" className="label md:pt-1">
          Contact
        </h2>
        <div>
          <Reveal>
            <p className="max-w-[30ch] text-2xl leading-snug tracking-[-0.015em] md:text-[28px]">
              Working on a chain, a protocol or something with cryptography in it? I&rsquo;d like to hear about it.
            </p>
          </Reveal>
          <Reveal className="mt-8 flex flex-wrap items-center gap-3">
            <a href={`mailto:${profile.email}`} className="link text-lg">
              {profile.email}
            </a>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(profile.email).then(() => setCopied(true));
              }}
              className="chip transition-colors hover:border-bone/40 hover:text-bone"
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email copied" : ""}
            </span>
          </Reveal>
          <Reveal className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            {profile.links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="group text-dim transition-colors hover:text-bone">
                {l.label} <span className="font-mono text-xs text-faint">{l.handle}</span> ↗
              </a>
            ))}
          </Reveal>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-line py-6 font-mono text-[11px] text-faint md:flex-row md:items-center md:justify-between">
        <span>© {new Date().getFullYear()} Arya Singh · India · {time} IST</span>
        <a href="#top" className="transition-colors hover:text-bone">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
