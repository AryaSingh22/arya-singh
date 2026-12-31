import { useState, type CSSProperties, type ReactNode } from "react";
import { education, expertise, tools, type Job, type Project } from "@/content/site";
import { ProjectDetails } from "./ProjectDetails";
import { DemoVideo } from "./ProjectMedia";

/*
  The page is built from these blocks. A Row holds any mix of them, and each one
  says how wide it wants to be: `span` is its share of the row, `min` is the width
  in pixels below which it drops to a line of its own.
*/

type Size = { span?: number; min?: number };
type Tone = keyof typeof tones;
// Spelled out so Tailwind keeps them.
const tones = { paper: "panel-paper", tint: "panel-tint", gold: "panel-gold" };

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-3.5">{children}</div>;
}

export function Panel({ span = 1, min = 280, tone = "paper", className = "", children }: Size & { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <section className={`panel ${tones[tone]} ${className}`} style={{ "--span": span, "--min": `${min}px` } as CSSProperties}>
      {children}
    </section>
  );
}

export const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="text-balance font-display text-[30px] leading-[1.15]">{children}</h2>
);

/** The large heading over a group of rows, with an optional line under it. */
export const SectionTitle = ({ id, children, intro, className = "mt-[72px]" }: { id: string; children: ReactNode; intro?: string; className?: string }) => (
  <div className={`mb-1.5 flex flex-col gap-2 text-paper ${className}`}>
    <h2 id={id} className="font-display text-[clamp(36px,3.1vw,44px)] leading-[1.1]">{children}</h2>
    {intro && <p className="max-w-[44em] text-pretty text-lg">{intro}</p>}
  </div>
);

export const TextLink = ({ href, children, label }: { href: string; children: ReactNode; label?: string }) => (
  <a href={href} aria-label={label} target="_blank" rel="noreferrer" className="text-link">{children}</a>
);

/** What Arya does, in one panel split by rules, straight under the hero. */
export function Expertise() {
  return (
    <section aria-label="What I do" className="grid bg-paper text-ink md:grid-cols-3">
      {expertise.map(({ name, text, proof }) => (
        <div key={name} className="flex flex-col gap-2.5 border-ink px-7 py-6 [&+&]:border-t-2 md:[&+&]:border-l-2 md:[&+&]:border-t-0">
          <h2 className="font-display text-[22px] leading-[1.2]">{name}</h2>
          <p className="max-w-[46ch] text-pretty">{text}</p>
          <a href={proof.href} className="text-link mt-auto">{proof.label}</a>
        </div>
      ))}
    </section>
  );
}

export function ListPanel({ title, items, ...size }: Size & { title: string; items: string[] }) {
  return (
    <Panel {...size} tone="tint">
      <Title>{title}</Title>
      <ul>
        {items.map((item) => <li key={item} className="text-pretty border-t-2 border-ink pb-[22px] pt-[18px] text-xl leading-[1.45]">{item}</li>)}
      </ul>
    </Panel>
  );
}

export function JobPanel({ job, current, ...size }: Size & { job: Job; current?: boolean }) {
  return (
    <Panel {...size} tone={current ? "gold" : "paper"} className="job">
      <p className={`font-mono text-sm ${current ? "" : "text-mute"}`}>{job.period}</p>
      <h3 className={`font-display leading-[1.1] ${current ? "text-[44px]" : "text-[26px]"}`}>{job.org}</h3>
      <p className="font-bold">{job.role}</p>
      <p className="max-w-[56ch] text-pretty">{job.summary}</p>
    </Panel>
  );
}

export function ProjectPanel({ project, large, tone, ...size }: Size & { project: Project; large?: boolean; tone?: Tone }) {
  const [open, setOpen] = useState(false);
  const { name, description, stack, status, href, demo, media, picture } = project;
  return (
    <Panel {...size} tone={tone}>
      {picture && media.kind === "image" && (
        <img src={media.src} alt={media.alt} loading="lazy" decoding="async" className="aspect-[1202/304] w-full bg-white object-contain ring-2 ring-ink" />
      )}
      {picture && media.kind === "video" && <DemoVideo media={media} />}
      <h3 className={`font-display leading-[1.15] ${large ? "text-[34px] sm:text-[40px]" : "text-[26px]"}`}>{name}</h3>
      <p className={`text-pretty ${large ? "max-w-[34em] text-xl" : "max-w-[54ch]"}`}>{description}</p>
      {status && <p className="font-mono text-sm text-mute">{status}</p>}
      <p className="font-mono text-sm leading-[1.6] text-mute">{stack.join(", ")}</p>
      <div className="mt-auto flex flex-wrap gap-x-6 gap-y-1">
        <button type="button" className="text-link" aria-haspopup="dialog" aria-label={`Details of ${name}`} onClick={() => setOpen(true)}>Details</button>
        <TextLink href={href} label={`${name} code on GitHub`}>Code</TextLink>
        {demo && <TextLink href={demo.href}>{demo.label}</TextLink>}
      </div>
      {open && <ProjectDetails project={project} onClose={() => setOpen(false)} />}
    </Panel>
  );
}

export function Approach({ text, ...size }: Size & { text: string }) {
  return (
    <Panel {...size}>
      <Title>How I work</Title>
      <p className="max-w-[24em] text-pretty text-[25px] font-medium leading-[1.45]">{text}</p>
      <p className="mt-auto border-t-2 border-ink pt-4">{education}</p>
    </Panel>
  );
}

export function Tools(size: Size) {
  return (
    <Panel {...size} tone="tint">
      <Title>Tools</Title>
      <dl>
        {tools.map(({ name, list }) => (
          <div key={name} className="flex flex-wrap gap-x-5 border-t-2 border-ink py-2.5">
            <dt className="w-[90px] font-bold">{name}</dt>
            <dd className="flex-[1_1_240px]">{list}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
