import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';

// 3D Cryptographic Block represent on-chain nodes
function CryptographicBlock() {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.x = elapsed * 0.12;
      meshRef.current.rotation.y = elapsed * 0.2;
    }
    if (wireRef.current) {
      wireRef.current.rotation.x = -elapsed * 0.08;
      wireRef.current.rotation.y = -elapsed * 0.12;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.8} floatIntensity={0.5}>
      {/* Outer Wireframe Blueprint Sphere */}
      <mesh ref={wireRef}>
        <sphereGeometry args={[2.6, 12, 12]} />
        <meshBasicMaterial color="#f59e0b" wireframe opacity={0.12} transparent />
      </mesh>

      {/* Main Cryptographic Solid Block */}
      <mesh ref={meshRef}>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial
          color="#0f1115"
          roughness={0.15}
          metalness={0.9}
        />
        {/* Inner glow wireframe (Verified state) */}
        <mesh>
          <boxGeometry args={[2.02, 2.02, 2.02]} />
          <meshBasicMaterial color="#10b981" wireframe opacity={0.45} transparent />
        </mesh>
      </mesh>

      {/* Spotlight for raw forging details */}
      <pointLight position={[3, 3, 3]} intensity={2.5} color="#f59e0b" />
      <pointLight position={[-3, -3, -3]} intensity={1.2} color="#10b981" />
    </Float>
  );
}

// Floating network particles (mempool transactions)
function NetworkParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    }
  });

  const count = 40;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color="#f59e0b"
        transparent
        opacity={0.65}
        sizeAttenuation
      />
    </points>
  );
}

// Terminal Text Scrambler / Typist for the Builder
function ConsoleTypist() {
  const [text, setText] = useState('');
  const commands = [
    'solc --optimize --runs 200 contract.sol',
    'Compiling smart contract...',
    'Optimizing storage slots...',
    'Gas Check: 21,000 gas (Perfect)',
    'STATUS: Deployed to mainnet (Block #24,902 confirmed)'
  ];
  const [cmdIndex, setCmdIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (cmdIndex >= commands.length) {
      const timer = setTimeout(() => {
        setCmdIndex(0);
        setCharIndex(0);
        setText('');
      }, 5000);
      return () => clearTimeout(timer);
    }

    const currentString = commands[cmdIndex];
    if (charIndex < currentString.length) {
      const typeTimer = setTimeout(() => {
        setText(prev => prev + currentString[charIndex]);
        setCharIndex(charIndex + 1);
      }, 40);
      return () => clearTimeout(typeTimer);
    } else {
      const nextTimer = setTimeout(() => {
        setText(prev => prev + '\n');
        setCmdIndex(cmdIndex + 1);
        setCharIndex(0);
      }, 600);
      return () => clearTimeout(nextTimer);
    }
  }, [cmdIndex, charIndex]);

  return (
    <div className="font-mono text-xs md:text-sm text-amber-500/80 bg-neutral-950/60 p-4 border border-border rounded-md backdrop-blur-sm shadow-inner max-w-lg min-h-[140px] flex flex-col justify-start">
      <div className="flex items-center gap-1.5 border-b border-border/40 pb-2 mb-2 select-none">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
        <span className="ml-2 text-[10px] text-muted-foreground">solidity-compiler@0.8.24</span>
      </div>
      <div className="flex-1 whitespace-pre-line text-left leading-relaxed">
        {text}
        <span className="animate-blink font-bold text-amber-400">_</span>
      </div>
    </div>
  );
}

interface ThreeDHeroProps {
  title: string;
  subtitle: string;
  description: string;
}

export default function ThreeDHero({ title, subtitle, description }: ThreeDHeroProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-neutral-950">
      {/* 3D Canvas Background */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 7.5], fov: 45 }}>
          <ambientLight intensity={0.4} />
          <spotLight position={[8, 8, 8]} angle={0.2} penumbra={1} intensity={1.5} castShadow />
          <CryptographicBlock />
          <NetworkParticles />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.4} />
        </Canvas>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 container mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-12 items-center pt-20">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="space-y-6 text-left"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className="badge-forge mb-4 inline-flex">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse-subtle" />
              {subtitle}
            </div>
            <h1 className="text-4xl lg:text-6xl font-extrabold leading-tight tracking-tight text-white">
              BUILDING THE ON-CHAIN <br />
              <span className="text-forge">{title}</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-slate-300 text-base md:text-lg leading-relaxed max-w-xl"
          >
            {description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-wrap gap-4 pt-2"
          >
            <a href="#projects">
              <button className="btn-forge group">
                View My Builds
                <span className="ml-2 group-hover:translate-x-1 transition-transform inline-block">→</span>
              </button>
            </a>
            <a href="#contact">
              <button className="btn-blueprint">
                Forge Together
              </button>
            </a>
          </motion.div>
        </motion.div>

        {/* Console Typist Overlay on larger screens */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="flex justify-center lg:justify-end"
        >
          <ConsoleTypist />
        </motion.div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
      >
        <div className="flex flex-col items-center gap-2 text-muted-foreground animate-float">
          <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500/70">Scroll Down</span>
          <div className="w-[1px] h-10 bg-gradient-to-b from-amber-500/50 to-transparent" />
        </div>
      </motion.div>
    </section>
  );
}
