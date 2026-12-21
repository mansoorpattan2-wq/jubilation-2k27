"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function FestivalCore({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const ring1Ref = React.useRef<THREE.Mesh>(null);
  const ring2Ref = React.useRef<THREE.Mesh>(null);
  const ring3Ref = React.useRef<THREE.Mesh>(null);
  const coreRef = React.useRef<THREE.Mesh>(null);
  const innerRef = React.useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (groupRef.current) {
      const targetX = mouse.current.y * 0.22;
      const targetY = mouse.current.x * 0.34;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        dt * 2.5
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY + t * 0.08,
        dt * 2.2
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.32;
      coreRef.current.rotation.z = Math.sin(t * 0.6) * 0.08;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.55;
      innerRef.current.rotation.x += dt * 0.25;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.24;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.18;
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.y += dt * 0.14;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.4}>
      <group ref={groupRef} scale={1.12}>
        {/* Outer faceted metallic diamond shell */}
        <mesh ref={coreRef} castShadow>
          <octahedronGeometry args={[1.38, 0]} />
          <meshStandardMaterial
            color="#310d47"
            metalness={0.94}
            roughness={0.16}
            emissive="#85145F"
            emissiveIntensity={0.38}
          />
        </mesh>

        {/* Gold precision wireframe cage */}
        <mesh scale={1.06}>
          <octahedronGeometry args={[1.38, 0]} />
          <meshBasicMaterial
            color="#FFC928"
            wireframe
            transparent
            opacity={0.48}
          />
        </mesh>

        {/* Inner incandescent amber prism */}
        <mesh ref={innerRef} scale={0.58}>
          <icosahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial
            color="#FF5B25"
            metalness={0.75}
            roughness={0.18}
            emissive="#FF5B25"
            emissiveIntensity={1.15}
          />
        </mesh>

        {/* Orbital Energy Ring 1 — Electric Gold */}
        <mesh ref={ring1Ref} rotation={[Math.PI * 0.42, 0.3, 0]}>
          <torusGeometry args={[2.15, 0.028, 24, 128]} />
          <meshStandardMaterial
            color="#FFC928"
            emissive="#FFC928"
            emissiveIntensity={0.95}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        {/* Orbital Energy Ring 2 — Energy Orange */}
        <mesh ref={ring2Ref} rotation={[-Math.PI * 0.34, 0.55, 0.2]}>
          <torusGeometry args={[2.55, 0.02, 24, 128]} />
          <meshStandardMaterial
            color="#FF5B25"
            emissive="#FF5B25"
            emissiveIntensity={0.85}
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>

        {/* Outer Architectural Gyroscope Ring — Festival Purple */}
        <mesh ref={ring3Ref} rotation={[0.18, 0.2, Math.PI * 0.5]}>
          <torusGeometry args={[3.05, 0.014, 16, 140]} />
          <meshStandardMaterial
            color="#c73997"
            emissive="#85145F"
            emissiveIntensity={0.75}
            transparent
            opacity={0.7}
          />
        </mesh>
      </group>
    </Float>
  );
}

function ParticleField({ count = 260 }: { count?: number }) {
  const pointsRef = React.useRef<THREE.Points>(null);

  const { positions, colors } = React.useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#FFC928"),
      new THREE.Color("#FF5B25"),
      new THREE.Color("#c73997"),
      new THREE.Color("#ffffff"),
    ];

    for (let i = 0; i < count; i += 1) {
      const r = 3.2 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      pos[i * 3 + 2] = r * Math.cos(phi) - 1.2;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.025;
      pointsRef.current.rotation.x += Math.min(delta, 0.05) * 0.008;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.048}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function StaticHeroFallback() {
  return (
    <div
      className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.45)_0%,rgba(255,91,37,0.18)_42%,transparent_72%)] blur-2xl sm:h-[460px] sm:w-[460px]" />
      <svg
        viewBox="0 0 360 360"
        className="absolute h-[260px] w-[260px] opacity-60 sm:h-[360px] sm:w-[360px]"
        fill="none"
      >
        <circle cx="180" cy="180" r="145" stroke="#85145F" strokeOpacity="0.5" strokeWidth="1" />
        <ellipse
          cx="180"
          cy="180"
          rx="132"
          ry="48"
          transform="rotate(-28 180 180)"
          stroke="#FFC928"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="124"
          ry="44"
          transform="rotate(34 180 180)"
          stroke="#FF5B25"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <path
          d="M180 68L244 180L180 292L116 180L180 68Z"
          stroke="url(#fallback-diamond)"
          strokeWidth="1.8"
          fill="url(#fallback-fill)"
          fillOpacity="0.35"
        />
        <defs>
          <linearGradient id="fallback-diamond" x1="116" y1="68" x2="244" y2="292" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFC928" />
            <stop offset="0.5" stopColor="#FF5B25" />
            <stop offset="1" stopColor="#85145F" />
          </linearGradient>
          <linearGradient id="fallback-fill" x1="180" y1="68" x2="180" y2="292" gradientUnits="userSpaceOnUse">
            <stop stopColor="#85145F" />
            <stop offset="1" stopColor="#17091F" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function HeroScene() {
  const [canRender3D, setCanRender3D] = React.useState(false);
  const mouse = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallScreen = window.innerWidth < 768;

    if (prefersReduced || isSmallScreen) {
      setCanRender3D(false);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setCanRender3D(Boolean(gl));
    } catch {
      setCanRender3D(false);
    }
  }, []);

  React.useEffect(() => {
    if (!canRender3D) return;
    const handlePointerMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [canRender3D]);

  if (!canRender3D) {
    return <StaticHeroFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<StaticHeroFallback />}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7.2], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        className="h-full w-full"
        aria-hidden="true"
      >
        <ambientLight intensity={0.45} color="#c9b9d1" />
        <directionalLight position={[5, 6, 5]} intensity={2.4} color="#FFC928" />
        <directionalLight position={[-6, -3, 3]} intensity={1.8} color="#85145F" />
        <pointLight position={[0, -3.5, 4]} intensity={12} color="#FF5B25" distance={14} />
        <pointLight position={[3, 2, -2]} intensity={8} color="#c73997" distance={12} />
        <FestivalCore mouse={mouse} />
        <ParticleField count={260} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
