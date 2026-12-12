import { cn } from "@/lib/utils";

/**
 * Letters roll up on hover: each character is stacked twice and slides
 * by one line, staggered left to right. Screen readers get the plain text.
 */
export function RollText({ text, className }: { text: string; className?: string }) {
  const chars = Array.from(text);
  return (
    <span className={cn("roll relative inline-flex overflow-hidden align-bottom leading-[1.05]", className)}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => (
        <span
          key={i}
          aria-hidden
          className="relative inline-block transition-transform duration-500 [transition-timing-function:cubic-bezier(.76,0,.24,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none"
          style={{ transitionDelay: `${i * 18}ms` }}
        >
          <span className="block">{c === " " ? " " : c}</span>
          <span className="absolute left-0 top-full block text-signal">{c === " " ? " " : c}</span>
        </span>
      ))}
    </span>
  );
}
