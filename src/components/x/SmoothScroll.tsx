import { useEffect } from "react";
import Lenis from "lenis";
import { getLenis, setLenis } from "./lenis";

/** A link such as /#projects arrives before the page is drawn, so the browser finds nothing to scroll to. */
function goToHash() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target) return;
  const go = () => {
    target.scrollIntoView({ behavior: "instant" });
    return window.scrollY;
  };
  const landed = go();
  // The type settles a moment later and can move the target. Leave readers who have already scrolled alone.
  document.fonts.ready.then(() => { if (Math.abs(window.scrollY - landed) < 2) go(); });
}

/** Smooth, weighted scrolling (off for people who ask for reduced motion). */
export function SmoothScroll() {
  useEffect(goToHash, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, touchMultiplier: 1.2 });
    setLenis(lenis);
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // in-page links glide instead of jumping
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = id ? document.getElementById(id) : document.body;
      if (!el) return;
      e.preventDefault();
      // wait a frame so a closing menu can hand scrolling back first
      requestAnimationFrame(() => getLenis()?.scrollTo(el, { duration: 1.1, force: true }));
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
