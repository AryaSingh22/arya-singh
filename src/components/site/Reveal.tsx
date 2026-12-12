import { motion, type HTMLMotionProps } from "framer-motion";

import { ease } from "./motion";

/** Fades content up and out of a slight blur the first time it scrolls into view. */
export function Reveal({ delay = 0, children, ...rest }: HTMLMotionProps<"div"> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}


/** Same reveal for list items, so lists stay valid HTML. */
export function RevealItem({ delay = 0, children, ...rest }: HTMLMotionProps<"li"> & { delay?: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease, delay }}
      {...rest}
    >
      {children}
    </motion.li>
  );
}
