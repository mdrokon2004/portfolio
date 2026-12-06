"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "./ThemeContext";

interface CrystalClusterCube {
  pos: [number, number, number];
  rot: [number, number, number];
  size: number;
  isCyan: boolean;
}

interface FragmentSeed {
  basePos: THREE.Vector3;
  assembledPos: THREE.Vector3;
  scale: number;
  speed: number;
  isCyan: boolean;
  kind: "octa" | "ico" | "cube";
}

const CLUSTER_CUBES: CrystalClusterCube[] = [
  { pos: [0, 0, 0], rot: [0.35, 0.55, 0.15], size: 0.92, isCyan: false },
  { pos: [0.38, 0.34, 0.28], rot: [0.7, 0.25, 0.4], size: 0.72, isCyan: true },
  { pos: [-0.42, -0.28, 0.3], rot: [0.2, 0.8, -0.35], size: 0.74, isCyan: false },
  { pos: [-0.32, 0.38, -0.26], rot: [-0.4, 0.3, 0.65], size: 0.64, isCyan: true },
  { pos: [0.34, -0.36, -0.24], rot: [0.55, -0.45, 0.25], size: 0.66, isCyan: false },
];

function CrystallineDataAlchemy({
  reducedMotion,
  isDark,
  lowPower,
}: {
  reducedMotion: boolean;
  isDark: boolean;
  lowPower: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const clusterRef = useRef<THREE.Group>(null);
  const coreLightRef = useRef<THREE.Mesh>(null);
  const fragmentRefs = useRef<(THREE.Mesh | null)[]>([]);
  const linesGeomRef = useRef<THREE.BufferGeometry>(null);
  const [assembled, setAssembled] = useState(false);

  const fragments: FragmentSeed[] = useMemo(() => {
    const count = lowPower ? 12 : 22;
    const list: FragmentSeed[] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rBase = 1.82 + (i % 3) * 0.32;
      const rAssembled = 1.42;
      list.push({
        basePos: new THREE.Vector3(
          rBase * Math.sin(phi) * Math.cos(theta),
          rBase * Math.sin(phi) * Math.sin(theta),
          rBase * Math.cos(phi)
        ),
        assembledPos: new THREE.Vector3(
          rAssembled * Math.sin(phi) * Math.cos(theta),
          rAssembled * Math.sin(phi) * Math.sin(theta),
          rAssembled * Math.cos(phi)
        ),
        scale: 0.08 + (i % 3) * 0.028,
        speed: 0.55 + (i % 4) * 0.22,
        isCyan: i % 2 === 0,
        kind: i % 3 === 0 ? "octa" : i % 3 === 1 ? "ico" : "cube",
      });
    }
    return list;
  }, [lowPower]);

  // Pre-allocate line positions (2 vertices per fragment: center -> fragment)
  const linePositions = useMemo(() => {
    const arr = new Float32Array(fragments.length * 2 * 3);
    fragments.forEach((f, idx) => {
      arr[idx * 6 + 0] = 0;
      arr[idx * 6 + 1] = 0;
      arr[idx * 6 + 2] = 0;
      arr[idx * 6 + 3] = f.basePos.x;
      arr[idx * 6 + 4] = f.basePos.y;
      arr[idx * 6 + 5] = f.basePos.z;
    });
    return arr;
  }, [fragments]);

  const pointerVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const t = state.clock.getElapsedTime();
    const scrollProgress =
      typeof window !== "undefined"
        ? Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.15)))
        : 0;

    pointerVec.set(state.pointer.x * 2.4, state.pointer.y * 1.8, 0.8);

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (0.12 + scrollProgress * 0.2);
      const targetX = state.pointer.y * 0.26 + scrollProgress * 0.34;
      const targetZ = -state.pointer.x * 0.2;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.055);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, 0.055);
      const targetScale = 1 - scrollProgress * 0.14;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.07)
      );
    }

    if (clusterRef.current) {
      clusterRef.current.rotation.y += delta * (assembled ? 0.32 : 0.14);
      clusterRef.current.rotation.x = Math.sin(t * 0.45) * 0.12;
      const clusterScale = assembled ? 0.92 : 1;
      clusterRef.current.scale.setScalar(
        THREE.MathUtils.lerp(clusterRef.current.scale.x, clusterScale, 0.08)
      );
    }

    if (coreLightRef.current) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.08;
      coreLightRef.current.scale.setScalar(pulse);
    }

    // Update floating crystal fragments + luminous connection lines
    const posAttr = linesGeomRef.current?.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;

    fragmentRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const seed = fragments[idx];
      const target = (assembled ? seed.assembledPos : seed.basePos).clone();
      target.multiplyScalar(1 + scrollProgress * 0.22);
      target.y += Math.sin(t * seed.speed + idx) * 0.07;

      const dist = mesh.position.distanceTo(pointerVec);
      if (dist < 1.35) {
        const push = (1.35 - dist) * 0.42;
        const dir = mesh.position.clone().sub(pointerVec).normalize();
        target.add(dir.multiplyScalar(push));
      }

      mesh.position.lerp(target, 0.08);
      mesh.rotation.x += delta * seed.speed * 0.65;
      mesh.rotation.y += delta * seed.speed * 0.85;

      if (posAttr) {
        posAttr.setXYZ(idx * 2, 0, 0, 0);
        posAttr.setXYZ(idx * 2 + 1, mesh.position.x, mesh.position.y, mesh.position.z);
      }
    });

    if (posAttr) {
      posAttr.needsUpdate = true;
    }

    // Smooth camera parallax
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      state.pointer.x * 0.36,
      0.045
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      state.pointer.y * 0.24,
      0.045
    );
    state.camera.lookAt(0, 0, 0);
  });

  const cyanColor = isDark ? "#00E5FF" : "#0284C7";
  const violetColor = isDark ? "#8B5CF6" : "#7C3AED";
  const glassTint = isDark ? "#D8E8FF" : "#A5D8FF";

  return (
    <Float speed={reducedMotion ? 0 : 1.3} rotationIntensity={0.18} floatIntensity={0.3}>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          setAssembled((prev) => !prev);
        }}
      >
        {/* Crystalline Glass Cube Cluster */}
        <group ref={clusterRef}>
          {CLUSTER_CUBES.map((cube, idx) => (
            <group key={idx} position={cube.pos} rotation={cube.rot}>
              {/* Outer Refractive Glass Cube */}
              <mesh>
                <boxGeometry args={[cube.size, cube.size, cube.size]} />
                <meshPhysicalMaterial
                  color={glassTint}
                  transmission={lowPower ? 0.45 : 0.78}
                  opacity={0.76}
                  transparent
                  roughness={0.08}
                  metalness={0.08}
                  ior={1.48}
                  thickness={0.65}
                  clearcoat={1}
                  clearcoatRoughness={0.05}
                  iridescence={0.85}
                />
                <Edges
                  scale={1.005}
                  threshold={15}
                  color={cube.isCyan ? cyanColor : violetColor}
                />
              </mesh>

              {/* Bright Internal Energy Core inside each crystal cube */}
              <mesh>
                <octahedronGeometry args={[cube.size * 0.24, 0]} />
                <meshStandardMaterial
                  color={cube.isCyan ? cyanColor : violetColor}
                  emissive={cube.isCyan ? cyanColor : violetColor}
                  emissiveIntensity={isDark ? 2.4 : 1.4}
                />
              </mesh>
            </group>
          ))}

          {/* Central Pulsing Energy Heart */}
          <mesh ref={coreLightRef}>
            <icosahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive={violetColor}
              emissiveIntensity={isDark ? 2.8 : 1.6}
            />
          </mesh>
        </group>

        {/* Luminous Data Connection Lines */}
        <lineSegments>
          <bufferGeometry ref={linesGeomRef}>
            <bufferAttribute
              attach="attributes-position"
              args={[linePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={cyanColor}
            transparent
            opacity={isDark ? (assembled ? 0.55 : 0.34) : 0.4}
          />
        </lineSegments>

        {/* Floating Crystalline Fragments */}
        {fragments.map((frag, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              fragmentRefs.current[idx] = el;
            }}
            position={frag.basePos}
            scale={frag.scale}
          >
            {frag.kind === "octa" ? (
              <octahedronGeometry args={[1, 0]} />
            ) : frag.kind === "ico" ? (
              <icosahedronGeometry args={[0.9, 0]} />
            ) : (
              <boxGeometry args={[1.1, 1.1, 1.1]} />
            )}
            <meshPhysicalMaterial
              color={frag.isCyan ? cyanColor : violetColor}
              emissive={frag.isCyan ? cyanColor : violetColor}
              emissiveIntensity={isDark ? 0.85 : 0.45}
              metalness={0.55}
              roughness={0.12}
              clearcoat={1}
              transparent
              opacity={0.92}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export default function HeroScene3D({ reducedMotion }: { reducedMotion: boolean }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [tabActive, setTabActive] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.hardwareConcurrency &&
      navigator.hardwareConcurrency <= 4
    ) {
      setLowPower(true);
    }
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const el = containerRef.current;
    if (!el) return () => document.removeEventListener("visibilitychange", onVisibility);

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="liquid-glass relative flex h-64 w-64 items-center justify-center rounded-3xl rotate-12 shadow-[0_0_80px_rgba(0,229,255,0.2)]">
          <div className="h-32 w-32 -rotate-12 rounded-2xl border border-[#8B5CF6]/50 bg-gradient-to-br from-[#00E5FF]/20 to-[#8B5CF6]/25" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-pointer"
      title="Data Alchemy: move pointer to interact, click crystal core to assemble"
      aria-hidden="true"
    >
      <Canvas
        dpr={lowPower ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        frameloop={isVisible && tabActive ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={isDark ? 0.55 : 0.9} />
        <directionalLight position={[4, 5, 4]} intensity={isDark ? 2.2 : 1.6} color="#FFFFFF" />
        <pointLight
          position={[-3.5, 2, 3]}
          intensity={isDark ? 16 : 10}
          color={isDark ? "#00E5FF" : "#0284C7"}
        />
        <pointLight
          position={[3.5, -2.5, -2]}
          intensity={isDark ? 14 : 9}
          color={isDark ? "#8B5CF6" : "#7C3AED"}
        />
        <CrystallineDataAlchemy
          reducedMotion={reducedMotion}
          isDark={isDark}
          lowPower={lowPower}
        />
        {!reducedMotion && !lowPower && (
          <Sparkles
            count={34}
            scale={5.2}
            size={1.6}
            speed={0.32}
            color={isDark ? "#00E5FF" : "#0284C7"}
            opacity={isDark ? 0.55 : 0.35}
          />
        )}
      </Canvas>
    </div>
  );
}
