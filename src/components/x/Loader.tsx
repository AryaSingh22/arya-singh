import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ease } from "./lib";

/**
 * A short "mining" intro: the nonce counts up until a hash with leading
 * zeros turns up, then the panel lifts away. About 1.4s, once per visit,
 * and skipped entirely with reduced motion.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const [show, setShow] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [found, setFound] = useState(false);

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setNonce(Math.floor(k * k * 48213));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setFound(true);
        setTimeout(() => setShow(false), 380);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const h = (n: number) => ((Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0).toString(16).padStart(8, "0") + "c0ffee42").slice(0, 14);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-signal p-6 text-void md:p-10"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease }}
          aria-hidden
        >
          <div className="flex justify-between font-mono text-xs uppercase tracking-[0.18em]">
            <span>Arya Singh</span>
            <span>{found ? "Block found" : "Mining"}</span>
          </div>
          <div>
            <div className="display text-[18vw] md:text-[12vw]">{String(nonce).padStart(5, "0")}</div>
            <div className="mt-4 flex items-center justify-between gap-6 font-mono text-xs uppercase tracking-[0.14em] md:text-sm">
              <span>nonce</span>
              <span className="truncate">0x{found ? "0000" + h(nonce).slice(4) : h(nonce)}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
