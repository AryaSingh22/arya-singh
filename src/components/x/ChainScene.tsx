import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { Beast, coats, joints } from "./beast";
import { height, scalePositions, spine, sway, width } from "./dragon";
import { forge } from "./forge";
import { bodyLength, type Model } from "./sculpt";

type Props = {
  active: boolean;
  stage: React.RefObject<HTMLDivElement>;
  onReady: () => void;
};

// Spine positions at even distances, running on past the tail for the tuft.
function measure() {
  const steps = 600;
  const points = Array.from({ length: steps + 1 }, (_, i) => new Vector3(...(spine(i / steps) as [number, number, number])));
  const distance = [0];
  for (let i = 1; i <= steps; i++) distance.push(distance[i - 1] + points[i].distanceTo(points[i - 1]));
  const length = distance[steps];
  const stations = Array.from({ length: joints }, (_, i) => {
    const d = Math.min(1, i / 100) * length;
    const j = Math.max(1, distance.findIndex((v) => v >= d));
    return (j - 1 + (d - distance[j - 1]) / (distance[j] - distance[j - 1])) / steps;
  });
  return { length, stations };
}

function Guardian({ stage, model, onReady }: Omit<Props, "active"> & { model: Model }) {
  const beast = useMemo(() => new Beast(coats.jade, model, true), [model]);
  const shown = useRef(false);
  const { length, stations } = useMemo(measure, []);
  const viewport = useThree((state) => state.viewport);
  const motion = useMemo(() => ({ x: 0, y: 0, time: 0 }), []);
  const work = useMemo(() => ({
    at: Array.from({ length: joints }, () => new Vector3()),
    forward: new Vector3(), up: new Vector3(), side: new Vector3(), gaze: new Vector3(),
  }), []);
  useEffect(() => () => beast.dispose(), [beast]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    motion.time += dt;
    motion.x = MathUtils.damp(motion.x, pointer.x, 3, dt);
    motion.y = MathUtils.damp(motion.y, -pointer.y, 3, dt);
    const offset = (t: number) => sway(t, motion.time, motion.x, motion.y);
    const { at, forward, up, side, gaze } = work;
    const unit = length / bodyLength;

    for (let i = 0; i < joints; i++) {
      if (i > 100) {
        // Carry on straight beyond the end of the spine.
        at[i].copy(at[i - 1]).multiplyScalar(2).sub(at[i - 2]);
        continue;
      }
      const [x, y, z] = spine(stations[i]);
      const [dx, dy] = offset(stations[i]);
      at[i].set(x - width / 2 + dx, height / 2 - y - dy, z);
    }
    for (let i = 0; i < joints; i++) {
      forward.copy(at[Math.max(0, i - 1)]).sub(at[Math.min(joints - 1, i + 1)]).normalize();
      // His back stays on the outside of the curve, tipped a little toward the reader.
      up.set(forward.y, -forward.x, 0.32).addScaledVector(forward, -0.32 * forward.z).normalize();
      side.crossVectors(forward, up).normalize();
      beast.setJoint(i, at[i], up, side, unit);
      if (i === 0) {
        const { head } = beast;
        gaze.set(-0.62 + motion.x * 0.35, -0.2 - motion.y * 0.25 + 0.03 * Math.sin(motion.time * 0.9), 0.72);
        head.origin.copy(at[0]);
        head.forward.copy(forward).lerp(gaze, 0.72).normalize();
        head.up.set(0.06, 1, 0.1).addScaledVector(head.forward, -(0.06 * head.forward.x + head.forward.y + 0.1 * head.forward.z)).normalize();
        head.side.crossVectors(head.forward, head.up).normalize();
        for (const v of [head.forward, head.up, head.side]) v.multiplyScalar(unit * 1.3);
      }
    }
    beast.set("uTime", motion.time);
    beast.set("uSwim", motion.time * 1.1);
    beast.set("uJaw", 0.17 + 0.05 * Math.sin(motion.time * 1.2));
    beast.update();
    if (!shown.current) {
      shown.current = true;
      onReady();
    }

    stage.current?.querySelectorAll<HTMLElement>(".milestone-scale").forEach((link, i) => {
      const [x, y] = offset(scalePositions[i]);
      link.style.transform = `translate(calc(-50% + ${x * viewport.width / width}px), calc(-50% + ${y * viewport.height / height}px))`;
    });
  });

  return <primitive object={beast.mesh} scale={viewport.width / width} />;
}

export default function ChainScene({ active, stage, onReady }: Props) {
  const [model, setModel] = useState<Model>();
  useEffect(() => {
    let gone = false;
    forge().model.then((m) => { if (!gone) setModel(m); });
    return () => { gone = true; };
  }, []);

  return (
    <Canvas
      orthographic camera={{ position: [0, 0, 500], zoom: 1, far: 1000 }}
      dpr={[1, 2]} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      frameloop={active ? "always" : "demand"}
      aria-hidden
    >
      {model && <Guardian stage={stage} model={model} onReady={onReady} />}
    </Canvas>
  );
}
