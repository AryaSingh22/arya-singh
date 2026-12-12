import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, Line, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { upstream } from "@/content/site";

/*
  A small, slow prop beside the hero text. Each cube is one of Arya's upstream
  pull requests, linked to the one before it, wound into a loose helix.
  It turns gently, leans a little toward the pointer, and a cube lifts
  when you hover it. Clicking a cube opens that pull request.
*/

const MINT = "#5fd3a9";
const BLOCKS = upstream.map((u) => ({
  label: `${u.repo} #${u.prs[0]}`,
  url: `https://github.com/${u.repo}/pull/${u.prs[0]}`,
}));

export type PropProps = {
  active: boolean;
  still: boolean;
  onHover: (label: string | null) => void;
};

const damp = THREE.MathUtils.damp;

function positions(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = i * 0.78;
    return new THREE.Vector3(Math.cos(a) * 1.15, (i - (n - 1) / 2) * 0.36, Math.sin(a) * 1.15);
  });
}

function Cube({
  i,
  pos,
  head,
  hovered,
  still,
  setHovered,
}: {
  i: number;
  pos: THREE.Vector3;
  head: boolean;
  hovered: boolean;
  still: boolean;
  setHovered: (i: number | null) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const s = hovered ? 1.18 : 1;
    if (still) {
      g.scale.setScalar(s);
      return;
    }
    g.scale.setScalar(damp(g.scale.x, s, 8, dt));
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(i);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    setHovered(null);
    document.body.style.cursor = "";
  };

  return (
    <group ref={ref} position={pos} rotation={[0.35, i * 0.4, 0.1]}>
      <RoundedBox
        args={[0.42, 0.42, 0.42]}
        radius={0.04}
        smoothness={2}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation();
          window.open(BLOCKS[i].url, "_blank", "noopener,noreferrer");
        }}
      >
        <meshStandardMaterial
          color={head ? "#16251f" : "#171816"}
          metalness={0.3}
          roughness={0.55}
          emissive={head ? MINT : "#000000"}
          emissiveIntensity={head ? 0.18 : 0}
        />
        <Edges threshold={20} color={head || hovered ? MINT : "#44463f"} />
      </RoundedBox>
    </group>
  );
}

function Helix({ still, onHover }: { still: boolean; onHover: PropProps["onHover"] }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const pts = useMemo(() => positions(BLOCKS.length), []);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => onHover(hovered === null ? null : BLOCKS[hovered].label), [hovered, onHover]);
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g || still) return;
    // a slow turn that pauses while a cube is hovered, plus a small lean toward the pointer
    if (hovered === null) g.userData.spin = (g.userData.spin ?? 0) + dt * 0.18;
    g.rotation.y = damp(g.rotation.y, (g.userData.spin ?? 0) + pointer.x * 0.25, 3, dt);
    g.rotation.x = damp(g.rotation.x, -pointer.y * 0.12, 3, dt);
  });

  return (
    <group rotation={[0.18, 0, -0.12]}>
      <group ref={group}>
        <Line points={pts} color={MINT} lineWidth={1} transparent opacity={0.3} />
        {pts.map((p, i) => (
          <Cube
            key={i}
            i={i}
            pos={p}
            head={i === pts.length - 1}
            hovered={hovered === i}
            still={still}
            setHovered={setHovered}
          />
        ))}
      </group>
    </group>
  );
}

export default function ChainProp({ active, still, onHover }: PropProps) {
  const [shown, setShown] = useState(false);
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      frameloop={active && !still ? "always" : "demand"}
      onCreated={() => setShown(true)}
      style={{ opacity: shown ? 1 : 0, transition: "opacity 1.2s ease" }}
      aria-hidden
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-5, -2, -4]} intensity={0.5} color="#9fb4ff" />
      <Helix still={still} onHover={onHover} />
    </Canvas>
  );
}
