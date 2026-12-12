import { motion } from "framer-motion";
import { profile, sections } from "@/content/site";
import { Clock } from "./Clock";
import { DotField } from "./DotField";
import { ThemeToggle } from "./ThemeToggle";
import { ease } from "./motion";

const nameWords = profile.name.split(" ");

export function Sidebar({ active }: { active: string }) {
  return (
    <header className="relative lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:py-20">
      <DotField className="pointer-events-none absolute -inset-x-6 inset-y-0 -z-10 hidden h-full w-[calc(100%+3rem)] opacity-70 [mask-image:radial-gradient(ellipse_at_30%_40%,black_20%,transparent_75%)] lg:block" />

      <div>
        <p className="label mb-6 flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
          </span>
          Open to protocol & core-dev roles
        </p>

        <h1 className="font-serif text-[clamp(3.25rem,7vw,5.5rem)] leading-[0.9] tracking-[-0.02em]">
          {nameWords.map((w, i) => (
            <span key={w} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className={`block ${i === 1 ? "italic" : ""}`}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.09 }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.35 }}
        >
          <p className="mt-6 text-lg text-ink">{profile.role}</p>
          <p className="mt-1 font-mono text-[13px] text-faint">{profile.chains.join("  ·  ")}</p>
          <p className="mt-6 max-w-xs leading-relaxed text-dim">{profile.line}</p>
        </motion.div>

        <nav aria-label="Sections" className="mt-14 hidden lg:block">
          <ul className="space-y-0.5">
            {sections.map((s, i) => {
              const on = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`group relative flex items-center gap-4 py-1.5 font-mono text-[12px] uppercase tracking-[0.14em] transition-colors ${
                      on ? "text-ink" : "text-faint hover:text-ink"
                    }`}
                    aria-current={on ? "true" : undefined}
                  >
                    <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative h-px w-8 bg-rule transition-[width] duration-300 group-hover:w-14">
                      {on && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-y-0 left-0 w-14 bg-signal"
                          transition={{ type: "spring", stiffness: 380, damping: 34 }}
                        />
                      )}
                    </span>
                    <span>{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <motion.div
        className="mt-10 lg:mt-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {profile.links.map((l) => (
            <li key={l.label}>
              <a className="link text-dim hover:text-ink" href={l.href} target="_blank" rel="noreferrer noopener">
                {l.label}
                <span aria-hidden className="ml-0.5 text-faint">↗</span>
              </a>
            </li>
          ))}
          <li>
            <a className="link text-dim hover:text-ink" href={`mailto:${profile.email}`}>
              Email
            </a>
          </li>
        </ul>
        <div className="mt-6 flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          <span>
            {profile.location} · <Clock timeZone={profile.timeZone} /> IST
          </span>
          <ThemeToggle />
        </div>
      </motion.div>
    </header>
  );
}
