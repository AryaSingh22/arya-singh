import { useEffect, useState } from "react";

/** True when the browser can draw WebGL 2 off screen and hand over the picture. */
export function canWebGL(): boolean {
  try {
    return !!new OffscreenCanvas(1, 1).getContext("webgl2") && "ImageBitmapRenderingContext" in window;
  } catch {
    return false;
  }
}

const gentle = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  const [match, setMatch] = useState(() => window.matchMedia(gentle).matches);
  useEffect(() => {
    const media = window.matchMedia(gentle);
    const on = () => setMatch(media.matches);
    media.addEventListener("change", on);
    return () => media.removeEventListener("change", on);
  }, []);
  return match;
}
