import { useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, MathUtils } from "three";
import { height, scalePositions, sway, width } from "./dragon";
import { serpentMesh } from "./serpentMesh";

type Props = {
  active: boolean;
  stage: React.RefObject<HTMLDivElement>;
  onReady: () => void;
};

function Serpent({ stage }: Pick<Props, "stage">) {
  const { geometry, stations, vertices } = useMemo(serpentMesh, []);
  const viewport = useThree((state) => state.viewport);
  const motion = useMemo(() => ({ x: 0, y: 0, time: 0 }), []);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    motion.time += dt;
    motion.x = MathUtils.damp(motion.x, pointer.x, 3, dt);
    motion.y = MathUtils.damp(motion.y, -pointer.y, 3, dt);
    const offset = (t: number) => sway(t, motion.time, motion.x, motion.y);
    const pos = geometry.attributes.position;
    let dx = 0, dy = 0;
    for (let i = 0; i < stations.length; i++) {
      if (stations[i] !== stations[i - 1]) [dx, dy] = offset(stations[i]);
      // Parallax within each section keeps the front plates and horns in relief.
      const depth = vertices[3 * i + 2];
      pos.setXY(i, vertices[3 * i] + dx + motion.x * depth * 0.1, vertices[3 * i + 1] - dy - motion.y * depth * 0.1);
    }
    pos.needsUpdate = true;
    stage.current?.querySelectorAll<HTMLElement>(".milestone-scale").forEach((link, i) => {
      const [x, y] = offset(scalePositions[i]);
      link.style.transform = `translate(calc(-50% + ${x * viewport.width / width}px), calc(-50% + ${y * viewport.height / height}px))`;
    });
  });

  return (
    <mesh geometry={geometry} scale={viewport.width / width}>
      <meshStandardMaterial vertexColors side={DoubleSide} flatShading roughness={0.62} metalness={0.11} />
    </mesh>
  );
}

export default function ChainScene({ active, stage, onReady }: Props) {
  return (
    <Canvas
      orthographic camera={{ position: [0, 0, 500], zoom: 1, far: 1000 }}
      dpr={[1, 2]} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      frameloop={active ? "always" : "demand"}
      onCreated={onReady} aria-hidden
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[-3, 6, 4]} intensity={2.4} />
      <directionalLight position={[4, -3, 2]} intensity={1.1} color="#7df7d6" />
      <Serpent stage={stage} />
    </Canvas>
  );
}
