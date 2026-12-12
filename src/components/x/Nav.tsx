import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/content/site";
import { RollText } from "./RollText";
import { ease, useIST } from "./lib";
import { getLenis } from "./lenis";

const menu = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "upstream", label: "Upstream" },
  { id: "built", label: "Built" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const time = useIST();

  useEffect(() => {
    const l = getLenis();
    if (open) {
      l?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      l?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex items-start justify-between p-4 before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-28 before:bg-gradient-to-b before:from-void/90 before:to-transparent md:p-6">
        <a href="#top" className="group pointer-events-auto block leading-none" aria-label="Arya Singh, back to top">
          <span className="display block text-[26px] md:text-[30px]">Arya</span>
          <span className="display block text-[26px] text-signal md:text-[30px]">Singh</span>
        </a>
        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href="#contact"
            className="group hidden items-center gap-2 rounded-full border border-line bg-void/70 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] backdrop-blur md:flex"
          >
            <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-signal" aria-hidden />
            <RollText text="Open to roles" />
          </a>
          <button
            ref={btn}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu"
            className="group relative flex h-11 items-center gap-3 rounded-full bg-bone px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-void"
          >
            <RollText text={open ? "Close" : "Menu"} />
            <span className="relative block h-2.5 w-4" aria-hidden>
              <span className={`absolute left-0 h-[1.5px] w-full bg-void transition-transform duration-500 ${open ? "top-1 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-full bg-void transition-transform duration-500 ${open ? "top-1 -rotate-45" : "top-2"}`} />
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            aria-label="Site"
            className="fixed inset-0 z-[65] flex flex-col justify-between bg-slab px-4 pb-6 pt-28 md:px-6"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease }}
          >
            <ul className="space-y-1">
              {menu.map((m, i) => (
                <li key={m.id} className="overflow-hidden">
                  <motion.a
                    href={`#${m.id}`}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-4"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.05 }}
                  >
                    <span className="label w-8">0{i + 1}</span>
                    <span className="display text-[15vw] md:text-[9vw]">
                      <RollText text={m.label} />
                    </span>
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-5">
              <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em]">
                {profile.links.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="group">
                    <RollText text={`${l.label} ↗`} />
                  </a>
                ))}
                <a href={`mailto:${profile.email}`} className="group">
                  <RollText text="Email ↗" />
                </a>
              </div>
              <span className="label">India · {time} IST</span>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
