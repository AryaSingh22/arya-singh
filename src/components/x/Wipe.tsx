import { motion } from "framer-motion";
import { ease } from "./lib";
import { cn } from "@/lib/utils";

/**
 * A mint bar sweeps across the line and leaves the text behind it.
 * Lines are passed in already broken, so the reveal follows the layout.
 */
export function WipeLines({
  lines,
  className,
  lineClassName,
  delay = 0,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
}) {
  return (
    <span className={cn("block", className)}>
      {lines.map((line, i) => (
        <motion.span
          key={i}
          className={cn("relative block w-fit max-w-full", lineClassName)}
          initial="hide"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        >
          <motion.span
            className="block"
            variants={{ hide: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.01, delay: delay + i * 0.09 + 0.38 }}
          >
            {line}
          </motion.span>
          <motion.span
            aria-hidden
            className="absolute inset-y-[6%] left-0 right-0 bg-signal"
            variants={{
              hide: { scaleX: 0, originX: 0 },
              show: { scaleX: [0, 1, 1, 0], originX: [0, 0, 1, 1] },
            }}
            transition={{ duration: 0.85, delay: delay + i * 0.09, ease, times: [0, 0.45, 0.46, 1] }}
          />
        </motion.span>
      ))}
    </span>
  );
}
