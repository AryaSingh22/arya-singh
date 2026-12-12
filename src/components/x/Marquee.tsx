import { cn } from "@/lib/utils";

/** Infinite horizontal ticker. The row is doubled so the loop is seamless. */
export function Marquee({
  items,
  reverse,
  speed = 40,
  className,
  itemClassName,
  sep = "✦",
}: {
  items: string[];
  reverse?: boolean;
  speed?: number;
  className?: string;
  itemClassName?: string;
  sep?: string;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className={itemClassName}>{t}</span>
          <span className="mx-[0.4em] text-signal" aria-hidden>
            {sep}
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("flex overflow-hidden whitespace-nowrap", className)}>
      <div
        className="flex w-max animate-marquee"
        style={{ ["--marquee-speed" as string]: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
