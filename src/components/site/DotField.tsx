import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./hooks";

/**
 * A quiet grid of dots behind the sidebar. Dots near the pointer grow and
 * darken, like a heat map of where you're reading. Canvas, ~1 draw per frame
 * only while the pointer moves; static when motion is reduced.
 */
export function DotField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GAP = 22;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let px = -9999;
    let py = -9999;
    let tx = -9999;
    let ty = -9999;
    let raf = 0;
    let running = false;

    const colour = () => {
      const s = getComputedStyle(document.documentElement);
      return { ink: s.getPropertyValue("--ink").trim(), signal: s.getPropertyValue("--signal").trim() };
    };
    let c = colour();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const d = Math.hypot(x - px, y - py);
          const t = Math.max(0, 1 - d / 160);
          const r = 0.7 + t * 1.8;
          ctx.fillStyle = t > 0.55 ? `hsl(${c.signal} / ${0.25 + t * 0.6})` : `hsl(${c.ink} / ${0.12 + t * 0.45})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = () => {
      px += (tx - px) * 0.18;
      py += (ty - py) * 0.18;
      draw();
      if (Math.abs(tx - px) > 0.5 || Math.abs(ty - py) > 0.5) {
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (px < -1000) {
        px = tx;
        py = ty;
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => {
      tx = ty = -9999;
      px = py = -9999;
      draw();
    };

    const themeObserver = new MutationObserver(() => {
      c = colour();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
