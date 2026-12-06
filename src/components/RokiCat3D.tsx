"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type RokiMood =
  | "idle"
  | "walking"
  | "running"
  | "sitting"
  | "stretching"
  | "jumping"
  | "peeking"
  | "happy"
  | "curious"
  | "playful"
  | "eating"
  | "sleeping";

interface RokiMeshProps {
  mood: RokiMood;
  facingDir: 1 | -1;
  pointerPos: { x: number; y: number };
  onPet: () => void;
  showYarn?: boolean;
}

function ChibiCatMesh({ mood, facingDir, pointerPos, onPet, showYarn }: RokiMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const tailGroupRef = useRef<THREE.Group>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const flPawRef = useRef<THREE.Mesh>(null);
  const frPawRef = useRef<THREE.Mesh>(null);
  const blPawRef = useRef<THREE.Mesh>(null);
  const brPawRef = useRef<THREE.Mesh>(null);
  const leftEyeGroupRef = useRef<THREE.Group>(null);
  const rightEyeGroupRef = useRef<THREE.Group>(null);
  const yarnRef = useRef<THREE.Mesh>(null);

  const blinkTimer = useRef(0);
  const [blinking, setBlinking] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    blinkTimer.current += delta;
    if (blinkTimer.current > 3.2 && mood !== "sleeping") {
      setBlinking(true);
      if (blinkTimer.current > 3.34) {
        setBlinking(false);
        blinkTimer.current = 0;
      }
    }

    const isMoving = mood === "walking" || mood === "running" || mood === "playful";
    const stepSpeed = mood === "running" || mood === "playful" ? 11 : 6.5;

    if (rootRef.current) {
      let targetY = -0.18 + Math.sin(t * 2.2) * 0.03;
      let targetRotY = facingDir === -1 ? -0.35 : 0.28;

      if (isMoving) {
        targetY = -0.16 + Math.abs(Math.sin(t * stepSpeed)) * 0.06;
      } else if (mood === "jumping" || mood === "happy") {
        targetY = -0.14 + Math.abs(Math.sin(t * 5.8)) * 0.24;
      } else if (mood === "sitting") {
        targetY = -0.25;
      } else if (mood === "sleeping") {
        targetY = -0.32 + Math.sin(t * 1.1) * 0.015;
      } else if (mood === "eating") {
        targetY = -0.22;
      } else {
        targetRotY = pointerPos.x * 0.35;
      }

      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, 0.14);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.1
      );
    }

    // Body breathing & stretching
    if (bodyRef.current) {
      const stretchZ = mood === "stretching" ? 1.24 : 1;
      const stretchY = mood === "stretching" ? 0.84 : 1 + Math.sin(t * 2.2) * 0.02;
      bodyRef.current.scale.z = THREE.MathUtils.lerp(bodyRef.current.scale.z, stretchZ, 0.1);
      bodyRef.current.scale.y = THREE.MathUtils.lerp(bodyRef.current.scale.y, stretchY, 0.1);
    }

    // 4 adorable paws animation
    if (flPawRef.current && frPawRef.current && blPawRef.current && brPawRef.current) {
      if (isMoving) {
        flPawRef.current.position.z = 0.26 + Math.sin(t * stepSpeed) * 0.13;
        frPawRef.current.position.z = 0.26 - Math.sin(t * stepSpeed) * 0.13;
        blPawRef.current.position.z = -0.22 - Math.sin(t * stepSpeed) * 0.12;
        brPawRef.current.position.z = -0.22 + Math.sin(t * stepSpeed) * 0.12;
      } else {
        flPawRef.current.position.z = THREE.MathUtils.lerp(flPawRef.current.position.z, 0.26, 0.12);
        frPawRef.current.position.z = THREE.MathUtils.lerp(frPawRef.current.position.z, 0.26, 0.12);
        blPawRef.current.position.z = THREE.MathUtils.lerp(blPawRef.current.position.z, -0.22, 0.12);
        brPawRef.current.position.z = THREE.MathUtils.lerp(brPawRef.current.position.z, -0.22, 0.12);
      }
    }

    // Head tilting & eating nod
    if (headRef.current) {
      const targetTiltZ =
        mood === "curious" || mood === "peeking"
          ? 0.24
          : mood === "sleeping"
            ? -0.14
            : -pointerPos.x * 0.12;
      const targetTiltX =
        mood === "sleeping"
          ? 0.3
          : mood === "eating"
            ? 0.25 + Math.sin(t * 7) * 0.12
            : -pointerPos.y * 0.12;

      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        targetTiltZ,
        0.1
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetTiltX,
        0.1
      );
    }

    // Expressive ear twitch
    if (leftEarRef.current && rightEarRef.current) {
      const twitch = mood === "curious" || mood === "happy" ? Math.sin(t * 8) * 0.08 : 0;
      leftEarRef.current.rotation.z = 0.3 + twitch;
      rightEarRef.current.rotation.z = -0.3 - twitch * 0.5;
    }

    // Flexible tail swish
    if (tailGroupRef.current) {
      const tailSpeed =
        mood === "happy" || mood === "playful" || mood === "running" ? 6.5 : 2.1;
      tailGroupRef.current.rotation.y = Math.sin(t * tailSpeed) * 0.45;
      tailGroupRef.current.rotation.x = mood === "sleeping" ? 0.5 : 0.15;
    }

    // Large anime eyes blinking & tracking
    const eyeScaleY =
      mood === "sleeping" ? 0.1 : blinking ? 0.08 : mood === "happy" ? 0.45 : 1;
    if (leftEyeGroupRef.current && rightEyeGroupRef.current) {
      leftEyeGroupRef.current.scale.y = THREE.MathUtils.lerp(
        leftEyeGroupRef.current.scale.y,
        eyeScaleY,
        0.35
      );
      rightEyeGroupRef.current.scale.y = THREE.MathUtils.lerp(
        rightEyeGroupRef.current.scale.y,
        eyeScaleY,
        0.35
      );
      const ex = THREE.MathUtils.clamp(pointerPos.x * 0.035, -0.04, 0.04);
      const ey = THREE.MathUtils.clamp(pointerPos.y * 0.025, -0.03, 0.03);
      leftEyeGroupRef.current.position.x = -0.21 + ex;
      rightEyeGroupRef.current.position.x = 0.21 + ex;
      leftEyeGroupRef.current.position.y = 0.02 + ey;
      rightEyeGroupRef.current.position.y = 0.02 + ey;
    }

    // Rolling yarn ball
    if (yarnRef.current && showYarn) {
      yarnRef.current.position.x = Math.sin(t * 2.8) * 0.62;
      yarnRef.current.position.y = -0.78 + Math.abs(Math.cos(t * 4.2)) * 0.14;
      yarnRef.current.rotation.z += delta * 4;
      yarnRef.current.rotation.x += delta * 2.5;
    }
  });

  return (
    <group>
      <group
        ref={rootRef}
        onClick={(e) => {
          e.stopPropagation();
          onPet();
        }}
      >
        {/* Soft Pearl Chibi Cat Body */}
        <mesh ref={bodyRef} position={[0, -0.46, 0]} scale={[1, 0.92, 1.15]}>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.28} metalness={0.08} />
        </mesh>

        {/* Subtle Cyan/Violet Collar Accent & Bell */}
        <mesh position={[0, -0.14, 0.06]} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[0.31, 0.032, 10, 32]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.45}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, -0.21, 0.37]}>
          <sphereGeometry args={[0.055, 14, 14]} />
          <meshStandardMaterial
            color="#00E5FF"
            emissive="#00E5FF"
            emissiveIntensity={0.9}
            metalness={0.5}
          />
        </mesh>

        {/* Four Adorable Paws */}
        <mesh ref={flPawRef} position={[-0.2, -0.78, 0.26]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.3} />
        </mesh>
        <mesh ref={frPawRef} position={[0.2, -0.78, 0.26]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.3} />
        </mesh>
        <mesh ref={blPawRef} position={[-0.22, -0.78, -0.22]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
        </mesh>
        <mesh ref={brPawRef} position={[0.22, -0.78, -0.22]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
        </mesh>

        {/* Flexible Curved Anime Tail */}
        <group ref={tailGroupRef} position={[0, -0.48, -0.4]}>
          <mesh position={[0, 0.16, -0.14]} rotation={[-0.6, 0, 0]}>
            <capsuleGeometry args={[0.06, 0.42, 8, 16]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.36, -0.28]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={0.5} />
          </mesh>
        </group>

        {/* Chibi Rounded Head */}
        <group ref={headRef} position={[0, 0.26, 0.08]}>
          <mesh scale={[1.1, 0.96, 0.98]}>
            <sphereGeometry args={[0.52, 28, 24]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.26} metalness={0.06} />
          </mesh>

          {/* Expressive Cat Ears */}
          <group ref={leftEarRef} position={[-0.35, 0.42, 0]} rotation={[0, 0, 0.3]}>
            <mesh>
              <coneGeometry args={[0.18, 0.36, 18]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.26} />
            </mesh>
            <mesh position={[0, -0.02, 0.07]}>
              <coneGeometry args={[0.1, 0.22, 16]} />
              <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={0.28} />
            </mesh>
          </group>

          <group ref={rightEarRef} position={[0.35, 0.42, 0]} rotation={[0, 0, -0.3]}>
            <mesh>
              <coneGeometry args={[0.18, 0.36, 18]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.26} />
            </mesh>
            <mesh position={[0, -0.02, 0.07]}>
              <coneGeometry args={[0.1, 0.22, 16]} />
              <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={0.28} />
            </mesh>
          </group>

          {/* Subtle Anime Cheek Blushes */}
          <mesh position={[-0.33, -0.1, 0.42]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color="#F472B6" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.33, -0.1, 0.42]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color="#F472B6" transparent opacity={0.45} />
          </mesh>

          {/* Large Expressive Anime Eyes */}
          <group ref={leftEyeGroupRef} position={[-0.21, 0.02, 0.47]}>
            <mesh scale={[1, 1.18, 0.4]}>
              <sphereGeometry args={[0.115, 18, 18]} />
              <meshStandardMaterial color="#07090F" roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.02, 0.04]} scale={[0.8, 0.9, 0.4]}>
              <sphereGeometry args={[0.085, 14, 14]} />
              <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[0.035, 0.045, 0.055]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
            </mesh>
          </group>

          <group ref={rightEyeGroupRef} position={[0.21, 0.02, 0.47]}>
            <mesh scale={[1, 1.18, 0.4]}>
              <sphereGeometry args={[0.115, 18, 18]} />
              <meshStandardMaterial color="#07090F" roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.02, 0.04]} scale={[0.8, 0.9, 0.4]}>
              <sphereGeometry args={[0.085, 14, 14]} />
              <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[0.035, 0.045, 0.055]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
            </mesh>
          </group>

          {/* Cute Pink Nose */}
          <mesh position={[0, -0.08, 0.52]}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshStandardMaterial color="#F472B6" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Rolling Virtual Yarn Ball */}
      {showYarn && (
        <mesh ref={yarnRef} position={[0.55, -0.78, 0.42]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color="#EC4899"
            emissive="#8B5CF6"
            emissiveIntensity={0.35}
            roughness={0.45}
          />
        </mesh>
      )}
    </group>
  );
}

export default function RokiCat3D({
  mood,
  facingDir = 1,
  pointerPos,
  onPet,
  showYarn = false,
}: {
  mood: RokiMood;
  facingDir?: 1 | -1;
  pointerPos: { x: number; y: number };
  onPet: () => void;
  showYarn?: boolean;
}) {
  const [webglOk, setWebglOk] = useState(true);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
    if (typeof navigator !== "undefined" && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
      setLowPower(true);
    }
  }, []);

  if (!webglOk) {
    return (
      <button
        type="button"
        onClick={onPet}
        aria-label="Pet ROKI"
        className="flex h-full w-full items-center justify-center bg-transparent"
      >
        <svg viewBox="0 0 64 64" className="h-20 w-20 drop-shadow-lg">
          <path d="M16 26L20 10L30 20H34L44 10L48 26" fill="#F8FAFC" />
          <ellipse cx="32" cy="36" rx="18" ry="15" fill="#F8FAFC" />
          <circle cx="25" cy="34" r="4" fill="#07090F" />
          <circle cx="39" cy="34" r="4" fill="#07090F" />
          <circle cx="25" cy="34" r="2.2" fill="#00E5FF" />
          <circle cx="39" cy="34" r="2.2" fill="#00E5FF" />
          <circle cx="26.5" cy="32.5" r="1" fill="#FFFFFF" />
          <circle cx="40.5" cy="32.5" r="1" fill="#FFFFFF" />
          <circle cx="32" cy="39" r="1.8" fill="#F472B6" />
        </svg>
      </button>
    );
  }

  return (
    <div className="h-full w-full cursor-pointer bg-transparent" title="Click to pet ROKI">
      <Canvas
        dpr={lowPower ? [1, 1.25] : [1, 1.6]}
        camera={{ position: [0, 0.04, 2.9], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[2, 4, 3]} intensity={1.7} color="#FFFFFF" />
        <pointLight position={[-2, 1, 2]} intensity={5.5} color="#00E5FF" />
        <pointLight position={[2, -1, 1]} intensity={4.5} color="#8B5CF6" />
        <ChibiCatMesh
          mood={mood}
          facingDir={facingDir}
          pointerPos={pointerPos}
          onPet={onPet}
          showYarn={showYarn}
        />
      </Canvas>
    </div>
  );
}
