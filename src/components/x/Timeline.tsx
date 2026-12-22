import { ArrowUpRight, ChevronLeft, ChevronRight, List, X } from "lucide-react";
import { useRef } from "react";
import { formatDate, milestones, type Milestone } from "@/content/milestones";

function Title({ item }: { item: Milestone }) {
  if (!item.href) return <span>{item.title}</span>;
  return (
    <a href={item.href} target="_blank" rel="noreferrer" className="hover:text-signal">
      {item.title} <ArrowUpRight size={15} className="inline align-middle text-faint" aria-hidden />
    </a>
  );
}

export function Timeline({ selected, select }: { selected: number; select: (index: number) => void }) {
  const list = useRef<HTMLDialogElement>(null);
  const item = milestones[selected];
  const count = milestones.length;
  return (
    <figcaption className="caption mx-auto max-w-[470px]">
      <div className="flex items-center justify-between gap-3">
        <span className="label">Career timeline</span>
        <button className="flex items-center gap-2 py-2 text-xs text-dim hover:text-signal"
          aria-haspopup="dialog" onClick={() => list.current?.showModal()}>
          <List size={14} aria-hidden /> All {count} milestones
        </button>
      </div>
      <div className="mb-4 flex gap-1" aria-hidden>
        {milestones.map((entry, i) => (
          <span key={entry.date + entry.title} className="h-0.5 flex-1 rounded-full"
            style={{ background: i === selected ? "#88f9ce" : i < selected ? "#427162" : "#293732" }} />
        ))}
      </div>
      <div className="grid grid-cols-[40px_minmax(0,1fr)_40px] items-start gap-1">
        <button className="step mt-1" aria-label="Previous milestone" onClick={() => select((selected + count - 1) % count)}>
          <ChevronLeft size={18} />
        </button>
        <div className="text-center" aria-live="polite" aria-atomic="true">
          <p className="font-mono text-xs text-signal">
            <time dateTime={item.date}>{formatDate(item.date)}</time> · {item.kind}
          </p>
          <p className="mt-1.5 text-base font-medium tracking-tight"><Title item={item} /></p>
          <p className="mt-1.5 min-h-[4.5em] text-[13px] leading-normal text-dim">{item.detail}</p>
        </div>
        <button className="step mt-1" aria-label="Next milestone" onClick={() => select((selected + 1) % count)}>
          <ChevronRight size={18} />
        </button>
      </div>
      <dialog ref={list} className="project-dialog" data-lenis-prevent aria-labelledby="timeline-title"
        onClick={(event) => { if (event.target === event.currentTarget) list.current?.close(); }}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-void px-5 py-4 sm:px-8">
          <h2 id="timeline-title" className="text-xl font-medium tracking-tight">Career timeline</h2>
          <button className="step" aria-label="Close timeline" onClick={() => list.current?.close()}><X size={19} /></button>
        </div>
        <ol className="divide-y divide-line px-5 sm:px-8">
          {milestones.map((event) => (
            <li key={event.date + event.title} className="grid gap-2 py-5 sm:grid-cols-[105px_1fr]">
              <time dateTime={event.date} className="font-mono text-xs text-signal sm:pt-1">{formatDate(event.date)}</time>
              <div>
                <p className="font-medium"><Title item={event} /></p>
                <p className="mt-1.5 text-sm leading-relaxed text-dim">{event.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </dialog>
    </figcaption>
  );
}
