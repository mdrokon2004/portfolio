"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type RokiMood = "idle" | "happy" | "curious" | "playful" | "sleeping";

interface RokiMeshProps {
  mood: RokiMood;
  pointerPos: { x: number; y: number };
  onPet: () => void;
}

function RokiProceduralCat({ mood, pointerPos, onPet }: RokiMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const blinkTimer = useRef(0);
  const [blinking, setBlinking] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // Natural blinking
    blinkTimer.current += delta;
    if (blinkTimer.current > 3.6 && mood !== "sleeping") {
      setBlinking(true);
      if (blinkTimer.current > 3.76) {
        setBlinking(false);
        blinkTimer.current = 0;
      }
    }

    if (rootRef.current) {
      const bob = mood === "sleeping" ? Math.sin(t * 1.2) * 0.02 : Math.sin(t * 2.4) * 0.05;
      rootRef.current.position.y = -0.15 + bob;
      if (mood === "happy" || mood === "playful") {
        rootRef.current.rotation.y = Math.sin(t * 4) * 0.14;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          pointerPos.x * 0.35,
          0.08
        );
      }
    }

    if (headRef.current) {
      const targetTiltZ =
        mood === "curious" ? 0.22 : mood === "sleeping" ? -0.12 : -pointerPos.x * 0.14;
      const targetTiltX = mood === "sleeping" ? 0.25 : -pointerPos.y * 0.14;
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        targetTiltZ,
        0.08
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetTiltX,
        0.08
      );
    }

    if (tailRef.current) {
      const tailSpeed = mood === "happy" || mood === "playful" ? 6 : 2;
      tailRef.current.rotation.z = Math.sin(t * tailSpeed) * 0.35 - 0.3;
    }

    const eyeScaleY = mood === "sleeping" ? 0.12 : blinking ? 0.1 : mood === "happy" ? 0.65 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.3);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(
        rightEyeRef.current.scale.y,
        eyeScaleY,
        0.3
      );
      const eyeOffsetX = THREE.MathUtils.clamp(pointerPos.x * 0.05, -0.05, 0.05);
      const eyeOffsetY = THREE.MathUtils.clamp(pointerPos.y * 0.04, -0.04, 0.04);
      leftEyeRef.current.position.x = -0.22 + eyeOffsetX;
      rightEyeRef.current.position.x = 0.22 + eyeOffsetX;
      leftEyeRef.current.position.y = 0.04 + eyeOffsetY;
      rightEyeRef.current.position.y = 0.04 + eyeOffsetY;
    }
  });

  return (
    <group
      ref={rootRef}
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
    >
      {/* Rounded Platinum Body */}
      <mesh position={[0, -0.45, 0]}>
        <capsuleGeometry args={[0.38, 0.36, 12, 24]} />
        <meshStandardMaterial color="#F1F5F9" metalness={0.25} roughness={0.22} />
      </mesh>

      {/* Violet Collar Accent */}
      <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.045, 12, 32]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={0.65}
          roughness={0.25}
        />
      </mesh>

      {/* Adorable Paws */}
      <mesh position={[-0.22, -0.82, 0.24]}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.25} />
      </mesh>
      <mesh position={[0.22, -0.82, 0.24]}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.25} />
      </mesh>

      {/* Animated Tail */}
      <mesh ref={tailRef} position={[0.38, -0.6, -0.24]} rotation={[0.4, 0, -0.3]}>
        <capsuleGeometry args={[0.055, 0.48, 8, 16]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.25} />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.32, 0]}>
        {/* Head Shell */}
        <mesh>
          <sphereGeometry args={[0.56, 28, 24]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.25} roughness={0.2} />
        </mesh>

        {/* Left & Right Ears */}
        <mesh position={[-0.36, 0.48, -0.04]} rotation={[0, 0, 0.28]}>
          <coneGeometry args={[0.17, 0.36, 16]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.22} />
        </mesh>
        <mesh position={[-0.35, 0.46, 0.05]} rotation={[0, 0, 0.28]}>
          <coneGeometry args={[0.09, 0.22, 16]} />
          <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.45} />
        </mesh>

        <mesh position={[0.36, 0.48, -0.04]} rotation={[0, 0, -0.28]}>
          <coneGeometry args={[0.17, 0.36, 16]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.22} />
        </mesh>
        <mesh position={[0.35, 0.46, 0.05]} rotation={[0, 0, -0.28]}>
          <coneGeometry args={[0.09, 0.22, 16]} />
          <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={0.45} />
        </mesh>

        {/* Black Digital Visor Face */}
        <mesh position={[0, 0.02, 0.42]} scale={[1.18, 0.86, 0.42]}>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#07090F" metalness={0.6} roughness={0.12} />
        </mesh>

        {/* Expressive Cyan Eyes */}
        <mesh ref={leftEyeRef} position={[-0.22, 0.04, 0.56]}>
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.9} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.22, 0.04, 0.56]}>
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.9} />
        </mesh>
      </group>
    </group>
  );
}

export default function RokiCat3D({
  mood,
  pointerPos,
  onPet,
}: {
  mood: RokiMood;
  pointerPos: { x: number; y: number };
  onPet: () => void;
}) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk) {
    return (
      <button
        type="button"
        onClick={onPet}
        aria-label="Pet ROKI"
        className="flex h-full w-full items-center justify-center"
      >
        <img src="/icon.svg" alt="ROKI robotic kitten" className="h-24 w-24" />
      </button>
    );
  }

  return (
    <div className="h-full w-full cursor-pointer" title="Click to pet ROKI">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.1, 2.75], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 4, 3]} intensity={1.8} color="#FFFFFF" />
        <pointLight position={[-2, 1, 2]} intensity={6} color="#00E5FF" />
        <pointLight position={[2, -1, 1]} intensity={5} color="#8B5CF6" />
        <RokiProceduralCat mood={mood} pointerPos={pointerPos} onPet={onPet} />
      </Canvas>
    </div>
  );
}
