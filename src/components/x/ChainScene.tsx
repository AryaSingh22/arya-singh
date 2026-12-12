import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { PRS, PR_AT, SEGMENTS, segT, spine, thickness } from "./dragon";

/*
  A small, slow prop beside the hero text: an original sky-serpent made of
  block scales joined by chain links. Nine of the larger scales are Arya's
  upstream pull requests. A gentle wave runs down the body, it turns slowly
  and leans toward the pointer, a PR scale lifts on hover, and a click opens
  that pull request.
*/

const MINT = "#5fd3a9";
const SCALE = "#191a17";
const EDGE = "#3d3f39";
const damp = THREE.MathUtils.damp;
const UP = new THREE.Vector3(0, 1, 0);

export type PropProps = {
  active: boolean;
  still: boolean;
  onHover: (label: string | null) => void;
};

const prIndex = new Map(PR_AT.map((seg, i) => [seg, i]));

/** Position and orientation of a point on the spine, with the scale's "up" turned away from the coil. */
function frame(t: number, time: number, out: THREE.Object3D) {
  const t0 = Math.min(t, 0.99);
  const p = new THREE.Vector3(...spine(t0, time));
  const tangent = new THREE.Vector3(...spine(t0 + 0.01, time)).sub(p).normalize();
  const side = new THREE.Vector3().crossVectors(tangent, UP).normalize();
  const normal = new THREE.Vector3().crossVectors(side, tangent).normalize();
  out.position.set(...spine(t, time));
  out.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, normal, tangent));
}

function Head() {
  // An original head: a wedge skull, a tapered snout, a lower jaw, swept horns and two small eyes.
  const mat = <meshStandardMaterial color={SCALE} metalness={0.3} roughness={0.55} />;
  return (
    <group scale={1.1}>
      <RoundedBox args={[0.3, 0.2, 0.34]} radius={0.04} smoothness={2} position={[0, 0.02, 0.04]}>
        {mat}
        <Edges threshold={20} color={EDGE} />
      </RoundedBox>
      <mesh position={[0, 0.02, 0.32]} rotation={[Math.PI / 2, Math.PI / 4, 0]}>
        <coneGeometry args={[0.13, 0.32, 4]} />
        {mat}
        <Edges threshold={20} color={EDGE} />
      </mesh>
      <mesh position={[0, -0.09, 0.22]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[0.18, 0.04, 0.3]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.1, 0.17, -0.1]} rotation={[-1.05, 0, s * -0.35]}>
            <coneGeometry args={[0.035, 0.36, 5]} />
            <meshStandardMaterial color="#2a2c27" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[s * 0.12, 0.07, 0.14]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color={MINT} emissive={MINT} emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Serpent({ still, onHover }: { still: boolean; onHover: PropProps["onHover"] }) {
  const group = useRef<THREE.Group>(null);
  const parts = useRef<(THREE.Object3D | null)[]>([]);
  const links = useRef<(THREE.Object3D | null)[]>([]);
  const head = useRef<THREE.Group>(null);
  const { pointer, invalidate } = useThree();
  const placed = useRef(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => onHover(hovered === null ? null : PRS[hovered].label), [hovered, onHover]);
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  const place = (time: number, dt: number, instant: boolean) => {
    for (let i = 0; i < SEGMENTS - 1; i++) {
      const o = parts.current[i];
      if (o) {
        frame(segT(i), time, o);
        o.rotateZ(Math.PI / 4); // diamond-set scales
        const pr = prIndex.get(i);
        const target = pr !== undefined && pr === hovered ? 1.25 : 1;
        o.scale.setScalar(instant ? target : damp(o.scale.x, target, 8, dt));
      }
      const l = links.current[i];
      if (l && i < SEGMENTS - 2) {
        frame((segT(i) + segT(i + 1)) / 2, time, tmp);
        l.position.copy(tmp.position);
        l.quaternion.copy(tmp.quaternion);
        l.rotateY(i % 2 ? Math.PI / 2 : 0); // links alternate like a chain
      }
    }
    if (head.current) frame(1, time, head.current);
  };

  // Lay the body out once, and again whenever it is held still (reduced motion, or off screen).
  useEffect(() => {
    if (still || !placed.current) {
      place(0, 0, true);
      placed.current = true;
      invalidate();
    }
  }, [still, hovered]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    const g = group.current;
    if (!g || still) return;
    place(state.clock.elapsedTime, dt, false);
    if (hovered === null) g.userData.spin = (g.userData.spin ?? 0) + dt * 0.14;
    g.rotation.y = damp(g.rotation.y, (g.userData.spin ?? 0) + pointer.x * 0.25, 3, dt);
    g.rotation.x = damp(g.rotation.x, -pointer.y * 0.12, 3, dt);
  });

  return (
    <group rotation={[0.42, 0, -0.08]}>
      <group ref={group}>
        {Array.from({ length: SEGMENTS - 1 }, (_, i) => {
          const t = segT(i);
          const pr = prIndex.get(i);
          const isPr = pr !== undefined;
          const w = thickness(t) * (isPr ? 1.35 : 1);
          const lit = isPr && pr === hovered;
          return (
            <group key={i} ref={(el) => void (parts.current[i] = el)}>
              <RoundedBox
                args={[w, w, w * 0.9]}
                radius={Math.min(0.04, w * 0.15)}
                smoothness={2}
                onPointerOver={
                  isPr
                    ? (e: ThreeEvent<PointerEvent>) => {
                        e.stopPropagation();
                        setHovered(pr);
                        document.body.style.cursor = "pointer";
                      }
                    : undefined
                }
                onPointerOut={
                  isPr
                    ? () => {
                        setHovered(null);
                        document.body.style.cursor = "";
                      }
                    : undefined
                }
                onClick={
                  isPr
                    ? (e: ThreeEvent<MouseEvent>) => {
                        e.stopPropagation();
                        window.open(PRS[pr].url, "_blank", "noopener,noreferrer");
                      }
                    : undefined
                }
              >
                <meshStandardMaterial
                  color={isPr ? "#17221e" : SCALE}
                  metalness={0.3}
                  roughness={0.55}
                  emissive={isPr ? MINT : "#000000"}
                  emissiveIntensity={lit ? 0.35 : isPr ? 0.08 : 0}
                />
                <Edges threshold={20} color={isPr ? MINT : EDGE} />
              </RoundedBox>
              {i % 4 === 1 && t > 0.12 && t < 0.92 && (
                <mesh position={[0, w * 0.62, 0]} rotation={[0, 0, Math.PI / 4]}>
                  <boxGeometry args={[0.012, w * 0.55, w * 0.5]} />
                  <meshStandardMaterial color="#2a2c27" metalness={0.4} roughness={0.5} />
                </mesh>
              )}
            </group>
          );
        })}
        {Array.from({ length: SEGMENTS - 2 }, (_, i) => (
          <mesh key={`l${i}`} ref={(el) => void (links.current[i] = el)}>
            <torusGeometry args={[Math.max(0.03, thickness(segT(i)) * 0.32), 0.008, 6, 14]} />
            <meshStandardMaterial color={MINT} transparent opacity={0.45} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        <group ref={head}>
          <Head />
        </group>
      </group>
    </group>
  );
}

export default function ChainProp({ active, still, onHover }: PropProps) {
  const [shown, setShown] = useState(false);
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.6], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      frameloop={active && !still ? "always" : "demand"}
      onCreated={() => setShown(true)}
      style={{ opacity: shown ? 1 : 0, transition: "opacity 1.2s ease" }}
      aria-hidden
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-5, -2, -4]} intensity={0.5} color="#9fb4ff" />
      <Serpent still={still} onHover={onHover} />
    </Canvas>
  );
}
