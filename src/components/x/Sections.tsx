import { Activity, ArrowRight, ArrowUpRight, Fingerprint, Layers, Network, Snowflake, Wallet, X, ChevronDown, GitMerge, GitPullRequest, GitPullRequestClosed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { about, alsoBuilt, education, now, profile, type Project, projects, stack, upstream, work } from "@/content/site";
import { easeOut, useIST } from "./lib";
import { ProjectMedia } from "./ProjectMedia";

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

const prStatus = {
  merged: { label: "Merged", Icon: GitMerge, tone: "text-signal" },
  open: { label: "Open", Icon: GitPullRequest, tone: "text-dim" },
  closed: { label: "Closed", Icon: GitPullRequestClosed, tone: "text-faint" },
};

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
        {upstream.slice(0, expanded ? upstream.length : featured).map(({ repo, pr, status, what }) => {
          const { label, Icon, tone } = prStatus[status];
          return (
          <li key={repo + pr}>
            <a href={`https://github.com/${repo}/pull/${pr}`} target="_blank" rel="noreferrer"
              className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-5 lg:grid-cols-[250px_1fr_auto]">
              <span className="flex min-w-0 items-center gap-2 font-mono text-[13px]">
                <Icon size={16} className={`shrink-0 ${tone}`} aria-hidden />
                <span className="break-words">{repo} <span className="text-dim">#{pr}</span></span>
              </span>
              <span className="col-span-2 text-[15px] leading-relaxed text-dim group-hover:text-bone lg:col-span-1">{what}</span>
              <span className="col-start-2 row-start-1 flex items-center gap-3 text-faint group-hover:text-signal lg:col-start-auto lg:row-start-auto">
                <span className={`font-mono text-xs ${tone}`}>{label}</span>
                <ArrowUpRight size={16} />
              </span>
            </a>
          </li>
          );
        })}
      </ul>
      <button className="mt-5 flex items-center gap-2 py-2 text-sm text-dim hover:text-signal" aria-expanded={expanded}
        aria-controls="pull-requests" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Show fewer pull requests" : `View all ${upstream.length} pull requests`}
        <ChevronDown size={15} className={expanded ? "rotate-180" : ""} />
      </button>
    </Section>
  );
}

/* ---------- Experience ---------- */

export function Work() {
  return (
    <Section id="work" title="Work">
      <ol className="career">
        {work.map((job) => (
          <li key={job.org}>
            <div className="period">{job.period}</div>
            <div className="relative min-w-0">
              <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[23px] font-medium tracking-tight">{job.org}</span>
                <span className="text-[15px] text-dim">{job.role}</span>
              </h3>
              <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-dim">{job.summary}</p>
              <p className="mt-4 font-mono text-xs leading-relaxed text-faint">{job.tags.join("  ·  ")}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Projects ---------- */

const icons = { Unsaid: Fingerprint, ThawGate: Snowflake, "ArbEngine Pro": Activity,
  "ERC-4337 Smart Wallet": Wallet, "Cross-Chain ArbEngine": Network, Conclave: Layers };

function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="detail-title" className="project-dialog" data-lenis-prevent
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) ref.current?.close(); }}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-void p-5 sm:px-8">
        <h3 id="detail-title" className="text-xl font-medium tracking-tight">{project.name}</h3>
        <button className="step" aria-label="Close project" onClick={() => ref.current?.close()}><X size={20} /></button>
      </div>
      <div className="p-5 sm:p-8">
        <p className="text-[15px] leading-relaxed text-dim">{project.summary}</p>
        <p className="mt-3 font-mono text-xs leading-relaxed text-faint">{project.stack.join(" · ")}</p>
        <div className="my-6 flex flex-wrap items-center gap-4 text-sm">
          <a className="link" href={project.href} target="_blank" rel="noreferrer">GitHub ↗</a>
          {project.demo && <a className="link text-signal" href={project.demo.href} target="_blank" rel="noreferrer">{project.demo.label} ↗</a>}
          {project.status && <span className="font-mono text-xs text-dim">{project.status}</span>}
        </div>
        <ProjectMedia m={project.media} shots={project.shots} />
      </div>
    </dialog>
  );
}

export function Built() {
  const [selected, select] = useState<Project | null>(null);
  return (
    <Section id="built" title="Projects">
      <div className="grid gap-4 lg:grid-cols-2">
        {projects.map((p) => {
          const Icon = icons[p.name] ?? Layers;
          return (
            <article key={p.name} className="project">
              <div className="flex items-center gap-3 text-signal">
                <Icon size={20} strokeWidth={1.5} />
                <span className="font-mono text-xs text-dim">{p.kind}</span>
              </div>
              <h3 className="mt-5 text-xl font-medium tracking-tight">
                <button className="inspect text-left" aria-haspopup="dialog" onClick={() => select(p)}>
                  {p.name}
                </button>
              </h3>
              <p className="mb-6 mt-2 text-[15px] leading-relaxed text-dim">{p.description}</p>
              <div className="mt-auto flex items-center justify-between text-[13px]">
                <span aria-hidden className="inline-flex items-center gap-2 text-signal">View details <ArrowRight size={15} /></span>
                <a className="relative inline-flex items-center gap-1 py-2 text-dim hover:text-signal"
                  aria-label={`${p.name} on GitHub`} href={p.href} target="_blank" rel="noreferrer">
                  GitHub <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <details className="group mt-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-y border-line py-5 text-sm text-dim hover:text-bone">
          More projects ({alsoBuilt.length}) <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
        </summary>
        <ul className="divide-y divide-line">
          {alsoBuilt.map((a) => (
            <li key={a.name}>
              <a href={a.href} target="_blank" rel="noreferrer"
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 text-sm hover:text-signal sm:grid-cols-[1fr_1fr_auto]">
                <span>{a.name}</span><span className="text-xs text-dim max-sm:row-start-2">{a.note}</span>
                <ArrowUpRight size={15} />
              </a>
            </li>
          ))}
        </ul>
      </details>
      {selected && <ProjectDetails project={selected} onClose={() => select(null)} />}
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
