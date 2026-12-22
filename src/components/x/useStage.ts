import { createContext, useEffect, useRef, useState } from "react";
import { canWebGL, useReducedMotion } from "./lib";
import type { Stage } from "./stage";

export const StageContext = createContext<{ stage: Stage | null; playing: boolean }>({ stage: null, playing: false });

/**
 * Loads the live dragon after the page has painted. Until then, without WebGL,
 * or when the reader pauses it, the still pictures stand in.
 * `run` goes up each time the reader crashes a case or applies a fix.
 */
export function useStage(failing: boolean, run: number, playing: boolean) {
  const [stage, setStage] = useState<Stage | null>(null);
  const gentle = useReducedMotion();
  const seen = useRef(run);

  useEffect(() => {
    if (stage || !playing || !canWebGL()) return;
    let gone = false;
    const open = () => {
      import("./stage").then(({ openStage }) => openStage())
        .then((next) => { if (!gone) setStage(next); })
        .catch(() => { /* The still pictures carry the page on their own. */ });
    };
    if (document.readyState === "complete") open();
    else window.addEventListener("load", open, { once: true });
    return () => {
      gone = true;
      window.removeEventListener("load", open);
    };
  }, [stage, playing]);

  useEffect(() => { if (stage) stage.reader.gentle = gentle; }, [stage, gentle]);
  useEffect(() => {
    stage?.play(playing);
    return () => stage?.play(false);
  }, [stage, playing]);
  useEffect(() => {
    if (!stage) return;
    // A scene that has only just loaded starts in the right state without a roar.
    if (seen.current === run) stage.reader.failing = failing;
    else stage.react(failing);
    seen.current = run;
  }, [stage, failing, run]);

  return stage;
}
