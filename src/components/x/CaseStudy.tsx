import { cases, type Case, type Trial } from "@/content/cases";
import { Dragon } from "./Dragon";
import { Title } from "./modules";

// Speed lines from the edge of the panel, the same ones every time.
const speedLines = (() => {
  let seed = 4;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const count = 46;
  return Array.from({ length: count }, (_, i) => {
    const a = (i + random() * 0.7) / count * Math.PI * 2, wide = 0.012 + random() * 0.03, inner = 0.5 + random() * 0.28;
    const at = (angle: number, r: number) => `${Math.round(300 + 450 * r * Math.cos(angle))} ${Math.round(200 + 300 * r * Math.sin(angle))}`;
    return `M${at(a - wide, 1)}L${at(a + wide, 1)}L${at(a, inner)}Z`;
  }).join("");
})();

function CaseBar({ trial, onTry }: { trial: Trial; onTry: (id: string, fixed: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-paper px-7 py-6 text-ink">
      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-1.5">
        <Title>Crash it. Then apply my fix.</Title>
        <p className="text-mute">Three real failures, replayed from the pull requests that fixed them.</p>
      </div>
      <div role="group" aria-label="Run the case" className="flex flex-wrap gap-2.5">
        <button type="button" className="press aria-pressed:bg-alarm aria-pressed:text-white" aria-pressed={!trial.fixed} onClick={() => onTry(trial.id, false)}>Crash it</button>
        <button type="button" className="press aria-pressed:bg-gold" aria-pressed={trial.fixed} onClick={() => onTry(trial.id, true)}>Apply the fix</button>
      </div>
      <div role="group" aria-label="Choose a failure" className="flex basis-full flex-wrap gap-2">
        {cases.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === trial.id} onClick={() => onTry(id, false)}
            className="min-h-11 border-2 border-ink px-4 py-2 text-left text-base font-medium hover:bg-tint aria-pressed:bg-ink aria-pressed:text-paper">{name}</button>
        ))}
      </div>
    </div>
  );
}

function Reaction({ current, trial: { fixed, run } }: { current: Case; trial: Trial }) {
  const { word, line, why } = fixed ? current.fixed : current.crashed;
  return (
    <div className="flex flex-wrap gap-y-3.5">
      <div aria-live="polite" aria-atomic="true" className={`verdict ${fixed ? "bg-gold text-ink" : "bg-alarm text-white"}`}>
        {!fixed && (
          <svg key={run} aria-hidden viewBox="0 0 600 400" preserveAspectRatio="none" className={`absolute inset-0 h-full w-full ${run ? "jolt" : ""}`}>
            <path d={speedLines} fill="#7E1405" />
          </svg>
        )}
        <p className="relative font-display text-[clamp(44px,4.9vw,70px)] leading-none">{word}</p>
        <p className="relative whitespace-pre-wrap font-mono text-[17px] font-medium [overflow-wrap:anywhere]">{line}</p>
        <p className="relative max-w-[30em] text-pretty">{why}</p>
      </div>
      <Dragon scene="face" className="reaction" calm={fixed}
        stills={[{ src: "/dragon/face-storm.webp" }]} calmStill={{ src: "/dragon/face-calm.webp" }}
        label={fixed ? "The dragon rests, eyes half closed, now the fix is in." : "The dragon roars, eyes red, while it’s crashing."} />
    </div>
  );
}

const Code = ({ children, className = "" }: { children: string; className?: string }) => (
  <pre className={`whitespace-pre-wrap font-mono text-[15px] leading-[1.6] [overflow-wrap:anywhere] ${className}`}>{children}</pre>
);

function BeforeAndAfter({ current }: { current: Case }) {
  return (
    <div className="flex flex-wrap gap-3.5">
      <div className="panel panel-tint !gap-3.5 [--min:320px]">
        <h3 className="font-bold">What gets sent</h3>
        <Code>{current.input}</Code>
      </div>
      <div className="panel panel-paper !gap-3.5 [--min:340px] [--span:1.4]">
        <h3 className="font-bold">My fix, merged</h3>
        <Code className="min-h-[7.9em]">{current.patch}</Code>
        <a className="text-link mt-auto" href={current.href} target="_blank" rel="noreferrer">Read {current.repo}</a>
      </div>
    </div>
  );
}

/** Replays a merged fix: the failure, what the dragon thinks of it, and the patch. */
export function CaseStudy({ trial, onTry }: { trial: Trial; onTry: (id: string, fixed: boolean) => void }) {
  const current = cases.find(({ id }) => id === trial.id) ?? cases[0];
  return (
    <section id="fixes" aria-label="Crash it, then apply my fix" className="flex flex-col gap-3.5">
      <CaseBar trial={trial} onTry={onTry} />
      <Reaction current={current} trial={trial} />
      <BeforeAndAfter current={current} />
    </section>
  );
}
