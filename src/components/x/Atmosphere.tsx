import { useEffect, useRef } from "react";
import { forge } from "./forge";
import { canWebGL } from "./lib";

/** How far the page is from the hero and from the contact section, each 1 when there and 0 when away. */
function whereabouts() {
  const h = window.innerHeight;
  const ease = (t: number) => {
    const u = Math.min(1, Math.max(0, t));
    return u * u * (3 - 2 * u);
  };
  const left = document.documentElement.scrollHeight - h - window.scrollY;
  return { hero: 1 - ease((window.scrollY / h - 0.12) / 0.6), contact: 1 - ease(left / h / 0.55) };
}

/** The storm behind the page. Without WebGL the night gradient stays. */
export function Atmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canWebGL()) return;
    let stop: (() => void) | undefined;
    let gone = false;
    let place = whereabouts();
    const update = () => { place = whereabouts(); };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // three.js arrives with the hero scene, after first paint.
    const { model, noise } = forge();
    Promise.all([import("./storm"), model, noise]).then(([{ storm }, shape, vapour]) => {
      if (gone || !canvas.current) return;
      const scene = storm(canvas.current, shape, vapour, () => place);
      stop = scene.stop;
      return scene.ready.then(() => {
        if (canvas.current) canvas.current.dataset.ready = "true";
      });
    }).catch(() => { /* The gradient stands on its own. */ });
    return () => {
      gone = true;
      stop?.();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div aria-hidden className="atmosphere">
      <canvas ref={canvas} />
    </div>
  );
}
