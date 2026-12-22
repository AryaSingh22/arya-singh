import { useContext, useEffect, useRef, useState } from "react";
import type { SceneName } from "./sets";
import { StageContext } from "./useStage";

type Still = { src: string; small?: string; className?: string };

function Picture({ src, small, className, eager, onLoad }: Still & { eager?: boolean; onLoad?: () => void }) {
  return (
    <img src={src} srcSet={small && `${small} 1200w, ${src} 2200w`} sizes={small && "(max-width: 600px) 190vw, 100vw"}
      alt="" className={className} onLoad={onLoad} decoding={eager ? "sync" : "async"}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
  );
}

type Props = {
  scene: SceneName;
  /** Shown first, back to front. */
  stills: Still[];
  /** Laid over them once `calm` is true. */
  calmStill?: Still;
  calm?: boolean;
  eager?: boolean;
  className?: string;
  /** What the picture shows, for people who can't see it. Decorative if left out. */
  label?: string;
};

export function Dragon({ scene, stills, calmStill, calm = false, eager, className = "", label }: Props) {
  const { stage, playing } = useContext(StageContext);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [settled, setSettled] = useState(false);
  const [wasCalm, setWasCalm] = useState(calm);
  if (calm && !wasCalm) setWasCalm(true);

  useEffect(() => {
    if (!stage || !canvas.current) return;
    let gone = false, remove: (() => void) | undefined;
    stage.add(canvas.current, scene, () => { if (!gone) setLive(true); }).then((undo) => {
      if (gone) undo();
      else remove = undo;
    }).catch(() => { /* Keep the still picture. */ });
    return () => {
      gone = true;
      remove?.();
      setLive(false);
    };
  }, [stage, scene]);

  return (
    <div className={`dragon dragon-${scene} ${className}`} data-live={live && playing} data-calm={calm && settled}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {stills.map((still) => <Picture key={still.src} {...still} eager={eager} />)}
      {calmStill && wasCalm && (
        <Picture {...calmStill} eager className="calm" onLoad={() => setSettled(true)} />
      )}
      <canvas ref={canvas} />
    </div>
  );
}
