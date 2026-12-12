import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./hooks";

const GLYPHS = "0123456789abcdef";

/**
 * Text that briefly decodes from hex noise, like a hash resolving.
 * Runs once when it first appears and again on hover of its parent group.
 */
export function Scramble({ text, className, trigger }: { text: string; className?: string; trigger?: number }) {
  const [out, setOut] = useState(text);
  const frame = useRef<number>();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setOut(text);
      return;
    }
    let tick = 0;
    const total = text.length * 2 + 6;
    const step = () => {
      tick++;
      setOut(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " " || i * 2 < tick - 6) return ch;
            return GLYPHS[(i * 7 + tick * 3) % GLYPHS.length];
          })
          .join(""),
      );
      if (tick < total) frame.current = window.setTimeout(step, 28);
    };
    step();
    return () => window.clearTimeout(frame.current);
  }, [text, trigger, reduced]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}
