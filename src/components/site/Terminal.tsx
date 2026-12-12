import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { usePrefersReducedMotion } from "./hooks";

/** `$ whoami --now`, typed out line by line once it scrolls into view. */
export function Terminal({ lines }: { lines: string[] }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.4 });
  const reduced = usePrefersReducedMotion();
  const command = "whoami --now";
  const full = [command, ...lines];
  const [chars, setChars] = useState(0);
  const total = full.reduce((n, l) => n + l.length, 0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setChars(total);
      return;
    }
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setChars(n);
      if (n >= total) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [inView, reduced, total]);

  let left = chars;
  const shown = full.map((l) => {
    const take = Math.max(0, Math.min(l.length, left));
    left -= l.length;
    return l.slice(0, take);
  });
  const cursorLine = shown.findIndex((s, i) => s.length < full[i].length);
  const caretAt = cursorLine === -1 ? full.length - 1 : cursorLine;

  return (
    <div
      ref={ref}
      className="rounded-md border border-rule bg-wash/60 font-mono text-[13px] leading-7 text-dim"
      aria-label={`whoami --now: ${lines.join("; ")}`}
    >
      <div className="flex items-center gap-1.5 border-b border-rule px-4 py-2.5" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-rule" />
        <span className="h-2 w-2 rounded-full bg-rule" />
        <span className="h-2 w-2 rounded-full bg-rule" />
        <span className="ml-3 text-[11px] text-faint">~/arya</span>
      </div>
      <div className="px-4 py-3" aria-hidden>
        {shown.map((s, i) => (
          <div key={i} className="min-h-7 whitespace-pre-wrap break-words">
            {i === 0 ? (
              <>
                <span className="text-signal">$</span> <span className="text-ink">{s}</span>
              </>
            ) : (
              <>
                <span className="text-faint">{s.length ? "→ " : ""}</span>
                {s}
              </>
            )}
            {i === caretAt && <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[3px] bg-ink animate-blink" />}
          </div>
        ))}
      </div>
    </div>
  );
}
