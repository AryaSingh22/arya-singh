import { useState, type ReactNode } from "react";
import { Scramble } from "./Scramble";
import { Reveal } from "./Reveal";

/** A numbered section with a sticky mono label, e.g. "[03] Work". */
export function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: number;
  title: string;
  children: ReactNode;
}) {
  const [hover, setHover] = useState(0);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 py-16 lg:scroll-mt-24 lg:py-20">
      <h2
        id={`${id}-title`}
        className="label sticky top-0 z-10 -mx-6 mb-10 md:-mx-12 flex items-center gap-3 bg-paper/85 px-6 py-4 md:px-12 backdrop-blur-sm lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none"
        onMouseEnter={() => setHover((n) => n + 1)}
      >
        <span className="text-ink">[{String(index).padStart(2, "0")}]</span>
        <Scramble text={title} trigger={hover} />
        <span className="h-px flex-1 bg-rule" aria-hidden />
      </h2>
      <Reveal>{children}</Reveal>
    </section>
  );
}
