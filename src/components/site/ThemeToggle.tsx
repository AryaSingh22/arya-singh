import { useTheme } from "./hooks";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, toggle] = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={`group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors hover:text-ink ${className}`}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="relative inline-block h-3 w-3 overflow-hidden rounded-full border border-current" aria-hidden>
        <span
          className="absolute inset-y-0 left-0 bg-current transition-[width] duration-500"
          style={{ width: dark ? "100%" : "50%" }}
        />
      </span>
      {dark ? "Dark" : "Light"}
    </button>
  );
}
