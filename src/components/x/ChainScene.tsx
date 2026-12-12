import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, QuadraticBezierLine, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { upstream } from "@/content/site";
import { hex } from "./lib";

/*
  The hero's chain. Each block is one of Arya's upstream pull requests,
  linked to the one before it. Blocks drop in genesis-first, the head block
  glows, the whole chain leans toward the pointer and drifts as you scroll.
  Clicking a block opens that pull request.
*/

const MINT = new THREE.Color("#2ff5b0");
const BLOCKS = upstream.map((u) => ({
  label: `#${u.prs[0]}`,
  repo: u.repo,
  url: `https://github.com/${u.repo}/pull/${u.prs[0]}`,
  hash: hex(u.repo + u.prs[0], 10),
}));

export type SceneProps = {
  /** 0 at the top of the hero, 1 once it has scrolled out */
  progress: React.MutableRefObject<number>;
  active: boolean;
  still: boolean;
};

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

function makeLabel(b: (typeof BLOCKS)[number], head: boolean) {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, s, s);
  const mono = '"Geist Mono Variable", ui-monospace, monospace';
  g.fillStyle = head ? "#2ff5b0" : "rgba(236,233,224,0.55)";
  g.font = `500 30px ${mono}`;
  g.fillText(b.repo.length > 22 ? b.repo.slice(0, 21) + "…" : b.repo, 40, 70);
  g.fillStyle = "rgba(236,233,224,0.28)";
  g.font = `400 24px ${mono}`;
  g.fillText(`0x${b.hash}`, 40, 110);
  g.fillStyle = head ? "#2ff5b0" : "#ece9e0";
  g.font = `400 132px "Anton", Impact, sans-serif`;
  g.fillText(b.label, 34, 460);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function layout(n: number, aspect: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    if (aspect >= 1) {
      pts.push(new THREE.Vector3((t - 0.5) * 13, Math.sin(t * Math.PI * 1.25) * 1.25 - 0.55, Math.cos(t * Math.PI * 2) * 1.6 - 1.2));
    } else {
      pts.push(new THREE.Vector3(Math.sin(t * Math.PI * 1.4) * 0.85, (0.5 - t) * 10.5 - 0.4, Math.cos(t * Math.PI * 2) * 1.2 - 1.5));
    }
  }
  return pts;
}

function Block({
  i,
  pos,
  head,
  fonts,
  hovered,
  setHovered,
  born,
}: {
  i: number;
  pos: THREE.Vector3;
  head: boolean;
  fonts: boolean;
  hovered: boolean;
  setHovered: (i: number | null) => void;
  born: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const b = BLOCKS[i];
  const tex = useMemo(() => (fonts ? makeLabel(b, head) : null), [b, head, fonts]);
  useEffect(() => () => tex?.dispose(), [tex]);
  const spin = useMemo(() => new THREE.Euler((i % 3) * 0.12 - 0.12, (i % 2 ? -1 : 1) * 0.35, (i % 4) * 0.05), [i]);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    // drop in, genesis first
    const k = THREE.MathUtils.clamp((t - born) / 0.9, 0, 1);
    const e = 1 - Math.pow(1 - k, 4);
    const bob = Math.sin(t * 0.8 + i * 0.9) * 0.08;
    g.position.set(pos.x, pos.y + (1 - e) * 4 + bob, pos.z);
    const target = (hovered ? 1.14 : 1) * (0.35 + 0.65 * e);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, target, 0.12));
    g.rotation.set(spin.x + Math.sin(t * 0.3 + i) * 0.06, spin.y + t * 0.05 * (i % 2 ? -1 : 1), spin.z);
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
    <group ref={ref} scale={0.01}>
      <RoundedBox
        args={[1.35, 1.35, 1.35]}
        radius={0.1}
        smoothness={3}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation();
          window.open(b.url, "_blank", "noopener,noreferrer");
        }}
      >
        <meshStandardMaterial
          color={head ? "#0d1a15" : "#141513"}
          metalness={0.55}
          roughness={0.32}
          emissive={head ? MINT : "#000000"}
          emissiveIntensity={head ? 0.12 : 0}
        />
        <Edges threshold={20} color={head || hovered ? "#2ff5b0" : "#3a3c37"} />
      </RoundedBox>
      {tex && (
        <mesh position={[0, 0, 0.681]}>
          <planeGeometry args={[1.2, 1.2]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function Links({ pts }: { pts: THREE.Vector3[] }) {
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  useFrame((_, dt) => {
    for (const l of refs.current) {
      const m = (l as unknown as { material?: { dashOffset: number } })?.material;
      if (m) m.dashOffset -= dt * 0.6;
    }
  });
  return (
    <>
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const mid = a.clone().lerp(p, 0.5).add(new THREE.Vector3(0, 0.6, 0.4));
        return (
          <QuadraticBezierLine
            key={i}
            ref={(el) => {
              refs.current[i] = el as unknown as THREE.Object3D;
            }}
            start={a}
            end={p}
            mid={mid}
            color="#2ff5b0"
            lineWidth={1.2}
            dashed
            dashScale={8}
            dashSize={0.6}
            gapSize={0.6}
            transparent
            opacity={0.55}
          />
        );
      })}
    </>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 26;
      a[i * 3 + 1] = (Math.random() - 0.5) * 16;
      a[i * 3 + 2] = (Math.random() - 0.5) * 12 - 3;
    }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.012;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.035} color="#bfc2b8" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function Rig({ progress, children }: { progress: SceneProps["progress"]; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { camera, pointer } = useThree();
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = progress.current;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * 0.22 - p * 0.5, 0.06);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.y * 0.12 + p * 0.35, 0.06);
    g.position.y = THREE.MathUtils.lerp(g.position.y, p * 2.4, 0.1);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 10 - p * 3, 0.08);
    camera.lookAt(0, 0, 0);
  });
  return <group ref={group}>{children}</group>;
}

function Chain({ progress, still }: { progress: SceneProps["progress"]; still: boolean }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const pts = useMemo(() => layout(BLOCKS.length, aspect), [aspect]);
  const fonts = useFontsReady();
  const [hovered, setHovered] = useState<number | null>(null);
  const head = BLOCKS.length - 1;
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  return (
    <Rig progress={progress}>
      <Links pts={pts} />
      {pts.map((p, i) => (
        <Block
          key={i}
          i={i}
          pos={p}
          head={i === head}
          fonts={fonts}
          hovered={hovered === i}
          setHovered={setHovered}
          born={still ? -10 : 0.25 + i * 0.14}
        />
      ))}
      <pointLight position={pts[head].clone().add(new THREE.Vector3(0, 0, 1.6))} color="#2ff5b0" intensity={14} distance={6} />
    </Rig>
  );
}

export default function ChainScene({ progress, active, still }: SceneProps) {
  const small = typeof window !== "undefined" && window.innerWidth < 768;
  return (
    <Canvas
      dpr={[1, small ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 10], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active && !still ? "always" : "demand"}
      aria-hidden
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 8, 6]} intensity={2.4} />
      <directionalLight position={[-8, -2, -6]} intensity={0.9} color="#9fb4ff" />
      <Chain progress={progress} still={still} />
      <Dust count={small ? 160 : 420} />
    </Canvas>
  );
}
