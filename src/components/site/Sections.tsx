import { motion } from "framer-motion";
import { useState } from "react";
import {
  about,
  alsoBuilt,
  education,
  now,
  profile,
  projects,
  stack,
  upstream,
  upstreamMore,
  work,
} from "@/content/site";
import { Section } from "./Section";
import { Terminal } from "./Terminal";
import { RevealItem } from "./Reveal";
import { ease } from "./motion";

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 12 12" className={`h-3 w-3 ${className}`} aria-hidden>
    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

export function About() {
  return (
    <Section id="about" index={1} title="About">
      <div className="space-y-5 text-[17px] leading-[1.7] text-dim">
        <p className="font-serif text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.2] tracking-[-0.01em] text-ink">
          I build the parts of a chain that other people build on, and I'd rather prove a thing{" "}
          <em className="text-signal">than promise it.</em>
        </p>
        {about.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="pt-2 font-mono text-[12px] text-faint">
          {education.degree} · {education.school} · {education.period}
        </p>
      </div>
    </Section>
  );
}

export function Now() {
  return (
    <Section id="now" index={2} title="Now">
      <Terminal lines={now} />
      <p className="mt-4 font-mono text-[11px] text-faint">Updated December 2026</p>
    </Section>
  );
}

export function Work() {
  return (
    <Section id="work" index={3} title="Work">
      <ol className="group/list space-y-10 lg:space-y-2">
        {work.map((job, i) => (
          <RevealItem
            key={job.org}
            delay={i * 0.06}
            className="relative grid gap-2 rounded-md p-0 transition-opacity duration-300 sm:grid-cols-[9.5rem_1fr] sm:gap-6 lg:-mx-5 lg:p-5 lg:group-hover/list:opacity-50 lg:hover:!opacity-100 lg:hover:bg-wash/70"
          >
              <p className="pt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">{job.period}</p>
              <div>
                <h3 className="text-[17px] leading-snug text-ink">
                  {job.role} <span className="text-faint">·</span> {job.org}
                </h3>
                <p className="mt-0.5 font-mono text-[12px] text-faint">{job.context}</p>
                <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-dim">
                  {job.points.map((p) => (
                    <li key={p} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-faint">
                      {p}
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                  {job.tags.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
          </RevealItem>
        ))}
      </ol>
    </Section>
  );
}

export function UpstreamSection() {
  return (
    <Section id="upstream" index={4} title="Upstream">
      <p className="mb-8 max-w-prose text-[15px] leading-relaxed text-dim">
        Pull requests to projects I don't own: chain infrastructure, validator clients and cryptography libraries.
      </p>
      <ul className="border-t border-rule">
        {upstream.map((u, i) => {
          const pr = u.prs[0];
          const href = `https://github.com/${u.repo}/pull/${pr}`;
          return (
            <RevealItem key={`${u.repo}-${pr}`} delay={Math.min(i, 6) * 0.04} className="border-b border-rule">
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group relative grid gap-1 py-4 sm:grid-cols-[13rem_1fr_auto] sm:items-baseline sm:gap-6"
                >
                  <span
                    className="absolute inset-0 -z-10 origin-left scale-x-0 bg-wash transition-transform duration-500 [transition-timing-function:cubic-bezier(.2,.7,.2,1)] group-hover:scale-x-100"
                    aria-hidden
                  />
                  <span className="font-mono text-[13px] text-ink">
                    {u.repo}
                    <span className="text-faint"> #{pr}</span>
                  </span>
                  <span className="text-[15px] leading-relaxed text-dim">
                    {u.what}
                    {u.draft && <span className="ml-2 font-mono text-[11px] text-faint">draft</span>}
                  </span>
                  <Arrow className="hidden text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal sm:block" />
                </a>
            </RevealItem>
          );
        })}
      </ul>
      <p className="mt-6 text-[14px] leading-relaxed text-faint">
        Also open:{" "}
        {upstreamMore.map((u, i) => (
          <span key={u.repo}>
            <a
              className="link font-mono text-[13px] text-dim hover:text-ink"
              href={`https://github.com/${u.repo}/pull/${u.pr}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              {u.repo}#{u.pr}
            </a>
            {i < upstreamMore.length - 1 ? ", " : "."}
          </span>
        ))}
      </p>
    </Section>
  );
}

function ProjectRow({ p, i }: { p: (typeof projects)[number]; i: number }) {
  const [open, setOpen] = useState(false);
  const Wrapper = p.href ? "a" : "div";
  return (
    <RevealItem delay={Math.min(i, 5) * 0.05} className="border-b border-rule">
        <Wrapper
          {...(p.href ? { href: p.href, target: "_blank", rel: "noreferrer noopener" } : {})}
          className="group block py-7"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-[clamp(1.9rem,4vw,2.75rem)] leading-none tracking-[-0.015em] text-ink">
              <span className="relative inline-block">
                {p.name}
                <motion.span
                  aria-hidden
                  className="absolute -bottom-1 left-0 h-px w-full origin-left bg-signal"
                  initial={false}
                  animate={{ scaleX: open ? 1 : 0 }}
                  transition={{ duration: 0.45, ease }}
                />
              </span>
            </h3>
            <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
              {p.kind}
              {p.href && (
                <Arrow className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
              )}
            </span>
          </div>
          <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-dim">{p.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
            {p.status && <span className="ml-2 font-mono text-[11px] text-faint">{p.status}</span>}
          </div>
        </Wrapper>
    </RevealItem>
  );
}

export function Built() {
  return (
    <Section id="built" index={5} title="Built">
      <ul className="border-t border-rule">
        {projects.map((p, i) => (
          <ProjectRow key={p.name} p={p} i={i} />
        ))}
      </ul>
      <div className="mt-10">
        <p className="label mb-4">Earlier, mostly EVM</p>
        <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {alsoBuilt.map((b) => (
            <li key={b.name} className="text-[14px] leading-snug">
              <a className="link text-ink" href={b.href} target="_blank" rel="noreferrer noopener">
                {b.name}
              </a>
              <span className="block text-faint">{b.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function Stack() {
  return (
    <Section id="stack" index={6} title="Stack">
      <dl className="border-t border-rule">
        {stack.map((row) => (
          <div key={row.chain} className="grid gap-2 border-b border-rule py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-6">
            <dt className="font-serif text-xl italic text-ink">{row.chain}</dt>
            <dd className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] text-dim">
              {row.tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <Section id="contact" index={7} title="Contact">
      <p className="font-serif text-[clamp(2.1rem,4.6vw,3.5rem)] leading-[1.05] tracking-[-0.02em] text-ink">
        Open to protocol, core-dev and smart-contract roles, and always happy to look at a{" "}
        <em>weird consensus bug.</em>
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${profile.email}`}
          className="group inline-flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-[15px] text-paper transition-transform duration-300 hover:-translate-y-0.5"
        >
          {profile.email}
          <Arrow className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <button
          type="button"
          onClick={copy}
          className="rounded-full border border-rule px-4 py-3 font-mono text-[12px] uppercase tracking-[0.12em] text-dim transition-colors hover:border-ink hover:text-ink"
          aria-live="polite"
        >
          {copied ? "Copied" : "Copy email"}
        </button>
      </div>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-md border border-rule bg-rule sm:grid-cols-3">
        {profile.links.map((l) => (
          <li key={l.label} className="bg-paper">
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer noopener"
              className="group flex items-center justify-between px-4 py-4 transition-colors hover:bg-wash"
            >
              <span>
                <span className="block text-[15px] text-ink">{l.label}</span>
                <span className="block font-mono text-[12px] text-faint">{l.handle}</span>
              </span>
              <Arrow className="text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Colophon() {
  return (
    <footer className="border-t border-rule py-10 font-mono text-[11px] leading-relaxed text-faint">
      <p>
        Built with React, Vite, Tailwind and Framer Motion. Set in Instrument Serif, Geist and Geist Mono. Deployed on
        Vercel.
      </p>
      <p className="mt-1">© {new Date().getFullYear()} Arya Singh</p>
    </footer>
  );
}
