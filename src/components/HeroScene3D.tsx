"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function NeuralSculpture({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const nodes = useMemo(() => {
    const pts: [number, number, number][] = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.95;
      pts.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.18;
      const targetX = state.pointer.y * 0.22;
      const targetZ = -state.pointer.x * 0.18;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.05);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, 0.05);
    }
    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.25;
      coreRef.current.rotation.y += delta * 0.32;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.22;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= delta * 0.18;
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Liquid Chrome / Glass Core */}
        <mesh ref={coreRef}>
          <torusKnotGeometry args={[0.92, 0.28, 128, 24, 2, 3]} />
          <meshPhysicalMaterial
            color="#d8e6f3"
            metalness={0.92}
            roughness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
            iridescence={0.85}
            iridescenceIOR={1.35}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Inner Glass Sphere */}
        <mesh>
          <icosahedronGeometry args={[0.55, 2]} />
          <meshPhysicalMaterial
            color="#00E5FF"
            transmission={0.75}
            opacity={0.85}
            transparent
            roughness={0.05}
            ior={1.45}
            thickness={0.8}
          />
        </mesh>

        {/* Orbital Telemetry Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.65, 0.014, 16, 96]} />
          <meshStandardMaterial
            color="#00E5FF"
            emissive="#00E5FF"
            emissiveIntensity={1.2}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-Math.PI / 4, -0.4, 0.3]}>
          <torusGeometry args={[1.95, 0.012, 16, 96]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={1.1}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Neural Constellation Nodes */}
        {nodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#00E5FF" : "#8B5CF6"}
              emissive={idx % 2 === 0 ? "#00E5FF" : "#8B5CF6"}
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export default function HeroScene3D({ reducedMotion }: { reducedMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [tabActive, setTabActive] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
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
        <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#00E5FF]/30 bg-gradient-to-br from-[#00E5FF]/15 via-[#151B28] to-[#8B5CF6]/20 shadow-[0_0_80px_rgba(0,229,255,0.18)]">
          <div className="h-36 w-36 rounded-full border border-[#8B5CF6]/40 bg-[#07090F]/80 backdrop-blur-xl" />
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        frameloop={isVisible && tabActive ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 5, 4]} intensity={2.2} color="#F1F5F9" />
        <pointLight position={[-4, 2, 3]} intensity={14} color="#00E5FF" />
        <pointLight position={[4, -3, -2]} intensity={12} color="#8B5CF6" />
        <NeuralSculpture reducedMotion={reducedMotion} />
        {!reducedMotion && (
          <Sparkles count={36} scale={5} size={1.8} speed={0.35} color="#00E5FF" opacity={0.55} />
        )}
      </Canvas>
    </div>
  );
}
