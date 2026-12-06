"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "./ThemeContext";

interface FragmentSeed {
  basePos: THREE.Vector3;
  assembledPos: THREE.Vector3;
  scale: number;
  speed: number;
  isCyan: boolean;
}

function DataAlchemySculpture({
  reducedMotion,
  isDark,
  lowPower,
}: {
  reducedMotion: boolean;
  isDark: boolean;
  lowPower: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const fragmentRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [assembled, setAssembled] = useState(false);

  const fragments: FragmentSeed[] = useMemo(() => {
    const count = lowPower ? 12 : 24;
    const list: FragmentSeed[] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rBase = 1.85 + (i % 3) * 0.28;
      const rAssembled = 1.48;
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
        scale: 0.065 + (i % 3) * 0.022,
        speed: 0.6 + (i % 4) * 0.25,
        isCyan: i % 2 === 0,
      });
    }
    return list;
  }, [lowPower]);

  const pointerVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const scrollProgress =
      typeof window !== "undefined"
        ? Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.15)))
        : 0;

    // Project 2D pointer into 3D interaction plane
    pointerVec.set(state.pointer.x * 2.4, state.pointer.y * 1.8, 0.8);

    if (groupRef.current) {
      // Smooth inertia & damping toward pointer
      groupRef.current.rotation.y += delta * (0.14 + scrollProgress * 0.22);
      const targetX = state.pointer.y * 0.26 + scrollProgress * 0.35;
      const targetZ = -state.pointer.x * 0.22;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.055);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, 0.055);
      const targetScale = 1 - scrollProgress * 0.14;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.07)
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.x += delta * (assembled ? 0.48 : 0.22);
      coreRef.current.rotation.y += delta * (assembled ? 0.56 : 0.28);
    }

    if (shellRef.current) {
      shellRef.current.rotation.y -= delta * 0.14;
      const shellScale = assembled ? 0.92 : 1 + scrollProgress * 0.24;
      shellRef.current.scale.setScalar(
        THREE.MathUtils.lerp(shellRef.current.scale.x, shellScale, 0.07)
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.22;
      ring1Ref.current.rotation.x = Math.PI / 3 + scrollProgress * 0.45;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= delta * 0.18;
      ring2Ref.current.rotation.y = -0.4 + scrollProgress * 0.6;
    }

    // Data Alchemy fragment physics: pointer proximity repulsion + spring return
    const t = state.clock.getElapsedTime();
    fragmentRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const seed = fragments[idx];
      const target = (assembled ? seed.assembledPos : seed.basePos).clone();
      target.multiplyScalar(1 + scrollProgress * 0.22);

      // Gentle ambient float
      target.y += Math.sin(t * seed.speed + idx) * 0.07;

      // Pointer proximity repulsion
      const dist = mesh.position.distanceTo(pointerVec);
      if (dist < 1.35) {
        const push = (1.35 - dist) * 0.42;
        const dir = mesh.position.clone().sub(pointerVec).normalize();
        target.add(dir.multiplyScalar(push));
      }

      mesh.position.lerp(target, 0.08);
      mesh.rotation.x += delta * seed.speed * 0.7;
      mesh.rotation.y += delta * seed.speed * 0.9;
    });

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
  const metalColor = isDark ? "#DCE7F5" : "#B8C7DC";

  return (
    <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.2} floatIntensity={0.35}>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          setAssembled((prev) => !prev);
        }}
      >
        {/* Central Liquid-Chrome Intelligence Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.72, lowPower ? 1 : 3]} />
          <meshPhysicalMaterial
            color={metalColor}
            metalness={0.94}
            roughness={0.07}
            clearcoat={1}
            clearcoatRoughness={0.05}
            iridescence={0.9}
            iridescenceIOR={1.38}
          />
        </mesh>

        {/* Refractive Glass Shell */}
        <mesh ref={shellRef}>
          <dodecahedronGeometry args={[1.16, 0]} />
          <meshPhysicalMaterial
            color={cyanColor}
            transmission={0.78}
            opacity={0.72}
            transparent
            roughness={0.06}
            ior={1.48}
            thickness={0.75}
          />
        </mesh>

        {/* Organized Lattice Wireframe */}
        <mesh rotation={[0.4, 0.2, 0]}>
          <icosahedronGeometry args={[1.38, 1]} />
          <meshStandardMaterial
            color={cyanColor}
            wireframe
            transparent
            opacity={isDark ? (assembled ? 0.32 : 0.16) : assembled ? 0.38 : 0.22}
          />
        </mesh>

        {/* Orbital Telemetry Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.68, 0.015, 16, lowPower ? 48 : 96]} />
          <meshStandardMaterial
            color={cyanColor}
            emissive={cyanColor}
            emissiveIntensity={isDark ? 1.2 : 0.6}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.4, 0.3]}>
          <torusGeometry args={[1.98, 0.012, 16, lowPower ? 48 : 96]} />
          <meshStandardMaterial
            color={violetColor}
            emissive={violetColor}
            emissiveIntensity={isDark ? 1.1 : 0.55}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Data Alchemy Floating Glass & Metallic Fragments */}
        {fragments.map((frag, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              fragmentRefs.current[idx] = el;
            }}
            position={frag.basePos}
            scale={frag.scale}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color={frag.isCyan ? cyanColor : violetColor}
              emissive={frag.isCyan ? cyanColor : violetColor}
              emissiveIntensity={isDark ? 0.9 : 0.45}
              metalness={0.75}
              roughness={0.15}
              clearcoat={1}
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
        <div className="liquid-glass relative flex h-64 w-64 items-center justify-center rounded-full shadow-[0_0_80px_rgba(0,229,255,0.18)]">
          <div className="h-36 w-36 rounded-full border border-[#8B5CF6]/40 bg-[#00E5FF]/10" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-pointer"
      title="Data Alchemy: move pointer to interact, click core to assemble"
      aria-hidden="true"
    >
      <Canvas
        dpr={lowPower ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        frameloop={isVisible && tabActive ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={isDark ? 0.5 : 0.85} />
        <directionalLight position={[4, 5, 4]} intensity={isDark ? 2.2 : 1.6} color="#FFFFFF" />
        <pointLight
          position={[-4, 2, 3]}
          intensity={isDark ? 14 : 9}
          color={isDark ? "#00E5FF" : "#0284C7"}
        />
        <pointLight
          position={[4, -3, -2]}
          intensity={isDark ? 12 : 8}
          color={isDark ? "#8B5CF6" : "#7C3AED"}
        />
        <DataAlchemySculpture
          reducedMotion={reducedMotion}
          isDark={isDark}
          lowPower={lowPower}
        />
        {!reducedMotion && !lowPower && (
          <Sparkles
            count={30}
            scale={5}
            size={1.6}
            speed={0.32}
            color={isDark ? "#00E5FF" : "#0284C7"}
            opacity={isDark ? 0.5 : 0.35}
          />
        )}
      </Canvas>
    </div>
  );
}
