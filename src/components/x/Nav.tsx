import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/content/site";
import { cn } from "@/lib/utils";

const links = [
  { id: "upstream", label: "Open source" },
  { id: "work", label: "Work" },
  { id: "built", label: "Projects" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export function Nav({ paused, toggleMotion }: { paused: boolean; toggleMotion: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        scrolled || open ? "border-line bg-void/80 backdrop-blur-md" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="flex items-center gap-2.5 text-[15px] font-medium tracking-tight" onClick={() => setOpen(false)}>
          <svg width="24" height="26" viewBox="0 0 24 26" fill="none" aria-hidden>
            <path d="M2 21 12 3l10 18-10-5z" stroke="currentColor" strokeWidth="1.7" className="text-signal"/>
            <path d="m12 8 3 6-3-1.3L9 14z" fill="currentColor" className="text-signal"/>
          </svg>
          {profile.name}
        </a>
        <div className="flex items-center gap-3 lg:gap-5">
          <nav aria-label="Site" className="hidden md:block">
            <ul className="flex items-center gap-4 text-sm lg:gap-7 text-dim">
              {links.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="transition-colors hover:text-bone">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button" onClick={toggleMotion}
            className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors",
              paused ? "border-signal/60 bg-signal/10 text-signal hover:bg-signal/20" : "border-line text-dim hover:text-signal")}
            title={paused ? "Play the dragon and clouds" : "Pause the dragon and clouds"}
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? "Play scene" : "Pause scene"}
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="text-sm text-dim md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Site"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden md:hidden"
          >
            <ul className="px-5 pb-4">
              {links.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={() => setOpen(false)} className="block border-t border-line py-3 text-[15px]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
