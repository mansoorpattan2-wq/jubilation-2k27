"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function AmbientParticleHalo({
  mouse,
}: {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = React.useRef<THREE.Group>(null);
  const ring1Ref = React.useRef<THREE.Mesh>(null);
  const ring2Ref = React.useRef<THREE.Mesh>(null);
  const ring3Ref = React.useRef<THREE.Mesh>(null);
  const dustRef = React.useRef<THREE.Points>(null);

  const { positions, colors } = React.useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#FFC928"),
      new THREE.Color("#FF5B25"),
      new THREE.Color("#d04ea0"),
      new THREE.Color("#f6e7ff"),
    ];

    for (let i = 0; i < count; i += 1) {
      // Distribute softly in an elegant flattened orbital halo
      const band = i % 3;
      const radius =
        band === 0
          ? 2.2 + Math.random() * 1.4
          : band === 1
            ? 3.4 + Math.random() * 2.6
            : 1.5 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.3;
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.78;
      pos[i * 3 + 2] = radius * Math.cos(phi) - 1.5;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      const targetX = mouse.current.y * 0.14;
      const targetY = mouse.current.x * 0.18;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        dt * 1.8
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        dt * 1.8
      );
    }

    if (dustRef.current) {
      dustRef.current.rotation.y = t * 0.032;
      dustRef.current.rotation.z = Math.sin(t * 0.12) * 0.05;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.065;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.048;
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.025;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Delicate hairline orbital energy rings — zero chunky geometry */}
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.36, -0.32, 0.25]} position={[0, 0, -1.2]}>
        <torusGeometry args={[2.95, 0.008, 12, 160]} />
        <meshBasicMaterial color="#FFC928" transparent opacity={0.32} />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI * 0.32, 0.42, -0.18]} position={[0, 0, -1.2]}>
        <torusGeometry args={[3.35, 0.007, 12, 160]} />
        <meshBasicMaterial color="#FF5B25" transparent opacity={0.28} />
      </mesh>

      <mesh ref={ring3Ref} rotation={[0.15, 0.18, 0]} position={[0, 0, -1.8]}>
        <torusGeometry args={[3.95, 0.005, 12, 180]} />
        <meshBasicMaterial color="#b03582" transparent opacity={0.24} />
      </mesh>

      {/* Subtle crystalline wireframe diamond nucleus far behind text */}
      <mesh rotation={[0.1, Math.PI * 0.25, 0]} position={[0, 0, -1.5]} scale={1.55}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color="#FFC928"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Fine ambient starlight & ember particles */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.036}
          vertexColors
          transparent
          opacity={0.72}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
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
      <div className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.42)_0%,rgba(255,91,37,0.16)_42%,transparent_72%)] blur-3xl sm:h-[520px] sm:w-[520px] lg:h-[680px] lg:w-[680px]" />
      <svg
        viewBox="0 0 420 420"
        className="absolute h-[290px] w-[290px] opacity-55 sm:h-[420px] sm:w-[420px] lg:h-[540px] lg:w-[540px]"
        fill="none"
      >
        <circle cx="210" cy="210" r="176" stroke="#85145F" strokeOpacity="0.45" strokeWidth="0.9" />
        <ellipse
          cx="210"
          cy="210"
          rx="168"
          ry="58"
          transform="rotate(-28 210 210)"
          stroke="#FFC928"
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />
        <ellipse
          cx="210"
          cy="210"
          rx="160"
          ry="54"
          transform="rotate(32 210 210)"
          stroke="#FF5B25"
          strokeOpacity="0.52"
          strokeWidth="0.95"
        />
        <path
          d="M210 74L284 210L210 346L136 210L210 74Z"
          stroke="url(#fallback-diamond-clean)"
          strokeWidth="1.2"
          fill="url(#fallback-fill-clean)"
          fillOpacity="0.22"
        />
        <defs>
          <linearGradient id="fallback-diamond-clean" x1="136" y1="74" x2="284" y2="346" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFC928" stopOpacity="0.7" />
            <stop offset="0.5" stopColor="#FF5B25" stopOpacity="0.65" />
            <stop offset="1" stopColor="#85145F" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="fallback-fill-clean" x1="210" y1="74" x2="210" y2="346" gradientUnits="userSpaceOnUse">
            <stop stopColor="#85145F" stopOpacity="0.5" />
            <stop offset="1" stopColor="#17091F" stopOpacity="0" />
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

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Unified refined geometric crest (matches the sleek mobile aesthetic on ALL screens) */}
      <StaticHeroFallback />

      {/* Subtle ambient WebGL particle halo + hairline orbital rings on desktop */}
      {canRender3D && (
        <div className="pointer-events-none absolute inset-0">
          <SceneErrorBoundary fallback={null}>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0, 7.6], fov: 44 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
              className="h-full w-full"
              aria-hidden="true"
            >
              <AmbientParticleHalo mouse={mouse} />
            </Canvas>
          </SceneErrorBoundary>
        </div>
      )}
    </div>
  );
}
