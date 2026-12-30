"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { INNER, LightWorld, loadRapierWorld, type CubeWorld, type Pusher } from "@/lib/cubePhysics";
import { CubeFallback } from "./CubeFallback";

const SIZE = 2.5;
const CORNER = 0.13;
const TILT = { x: 0.42, y: -0.62 };

/** 0 = low, 1 = medium, 2 = high */
type Tier = 0 | 1 | 2;
const TIERS = [
  { spheres: 9, dpr: 1, detail: 14 },
  { spheres: 14, dpr: 1.5, detail: 20 },
  { spheres: 20, dpr: 1.75, detail: 30 },
] as const;

function firstTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 8;
  if (nav.connection?.saveData || cores <= 3 || memory <= 2) return 0;
  const phone = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  return phone || cores <= 4 || memory <= 4 ? 1 : 2;
}

/** What the visitor is doing, shared with the render loop without re-rendering React. */
interface Touch {
  inside: boolean;
  x: number;
  y: number;
  clicked: { x: number; y: number } | null;
}

// ---------------------------------------------------------------- materials

/** A small studio of glowing panels, used only for reflections. Nothing is downloaded. */
function useStudio() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");
    const box = new THREE.BoxGeometry(1, 1, 1);
    const panel = (color: string, power: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
      m.position.set(...p);
      m.scale.set(...s);
      m.lookAt(0, 0, 0);
      scene.add(m);
    };
    panel("#ffffff", 9, [2, 6, 3], [4, 2.4, 0.1]);
    panel("#d9f6ff", 5, [-5, 3, 4], [1, 5, 0.1]);
    panel("#00DDF5", 5, [-6, 0, -1], [3, 4, 0.1]);
    panel("#A566FF", 6, [6, -1, 1], [3, 5, 0.1]);
    panel("#ffffff", 2, [0, -1, 7], [6, 0.25, 0.1]);
    panel("#3a4c78", 1.5, [0, -6, 0], [8, 8, 0.1]);
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(scene, 0.03);
    pmrem.dispose();
    scene.traverse((o) => o instanceof THREE.Mesh && (o.material as THREE.Material).dispose());
    box.dispose();
    return target;
  }, [gl]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture.texture;
}

/** Thin light lines that follow the rounded edges, cyan on one side and violet on the other. */
const EDGE_VERTEX = `
  varying vec3 vP;
  void main() {
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const EDGE_FRAGMENT = `
  varying vec3 vP;
  uniform float uPower;
  uniform float uPulse;
  uniform vec3 uCyan;
  uniform vec3 uViolet;
  void main() {
    vec3 a = abs(vP) / ${(SIZE / 2).toFixed(3)};
    float hi = max(a.x, max(a.y, a.z));
    float lo = min(a.x, min(a.y, a.z));
    float mid = a.x + a.y + a.z - hi - lo;
    float line = smoothstep(0.955, 0.982, mid);
    float halo = smoothstep(0.78, 1.0, mid) * 0.16;
    vec3 tint = mix(uCyan, uViolet, smoothstep(-1.3, 1.3, vP.x - vP.y * 0.8));
    float alpha = (line * 0.85 + halo) * uPower * (1.0 + uPulse);
    gl_FragColor = vec4(mix(tint, vec3(1.0), line * 0.25 + uPulse * 0.15), alpha);
    #include <colorspace_fragment>
  }`;

function useBlob() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.45, "rgba(255,255,255,.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

const SPHERE_COLORS = ["#00c9e6", "#9d5cff", "#00c9e6", "#e6eeff", "#8a45f2", "#26344f"];

// ---------------------------------------------------------------- scene

function Scene({ tier, dark, still, engaged, touch, onSlow }: {
  tier: Tier;
  dark: boolean;
  still: boolean;
  engaged: boolean;
  touch: React.RefObject<Touch>;
  onSlow: () => void;
}) {
  const { spheres, detail } = TIERS[tier];
  const studio = useStudio();
  const blob = useBlob();
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const cube = useRef<THREE.Group>(null);
  const balls = useRef<THREE.InstancedMesh>(null);
  const shadows = useRef<THREE.InstancedMesh>(null);
  const world = useRef<CubeWorld | null>(null);
  const time = useRef(0);
  const pulse = useRef(0);
  const speed = useRef({ frames: 0, total: 0, warm: 0 });

  const parts = useMemo(() => {
    const uniforms = (power: number) => ({
      uPower: { value: power },
      uPulse: { value: 0 },
      uCyan: { value: new THREE.Color("#00DDF5") },
      uViolet: { value: new THREE.Color("#A566FF") },
    });
    const edge = (side: THREE.Side, power: number) =>
      new THREE.ShaderMaterial({
        vertexShader: EDGE_VERTEX,
        fragmentShader: EDGE_FRAGMENT,
        uniforms: uniforms(power),
        transparent: true,
        depthWrite: false,
        side,
      });
    return {
      box: new RoundedBoxGeometry(SIZE, SIZE, SIZE, 5, CORNER),
      back: edge(THREE.BackSide, 0.5),
      front: edge(THREE.FrontSide, 1.4),
      inner: edge(THREE.DoubleSide, 0.3),
      matrix: new THREE.Matrix4(),
      point: new THREE.Vector3(),
      ray: new THREE.Raycaster(),
      plane: new THREE.Plane(),
      ndc: new THREE.Vector2(),
      pusher: { active: false, x: 0, y: 0, z: 0 } as Pusher,
    };
  }, []);
  useEffect(
    () => () => {
      parts.box.dispose();
      parts.back.dispose();
      parts.front.dispose();
      parts.inner.dispose();
    },
    [parts]
  );

  const place = () => {
    const w = world.current;
    if (!w || !balls.current || !shadows.current) return;
    const floor = -SIZE / 2 + 0.09;
    for (let i = 0; i < w.count; i++) {
      const [x, y, z] = [w.pos[i * 3], w.pos[i * 3 + 1], w.pos[i * 3 + 2]];
      const r = w.radius[i];
      balls.current.setMatrixAt(i, parts.matrix.makeScale(r, r, r).setPosition(x, y, z));
      // Contact shadow on the cube's floor: tighter and darker as a sphere gets close to it.
      const spread = r * (2.1 + (y - floor) * 0.9);
      parts.matrix.makeRotationX(-Math.PI / 2).scale(parts.point.set(spread, spread, 1));
      shadows.current.setMatrixAt(i, parts.matrix.setPosition(x, floor + 0.002 * i * 0.2, z));
    }
    balls.current.instanceMatrix.needsUpdate = true;
    shadows.current.instanceMatrix.needsUpdate = true;
  };

  useEffect(() => {
    const light = new LightWorld(spheres);
    world.current = light;
    const color = new THREE.Color();
    for (let i = 0; i < spheres; i++) balls.current?.setColorAt(i, color.set(SPHERE_COLORS[i % SPHERE_COLORS.length]));
    if (balls.current?.instanceColor) balls.current.instanceColor.needsUpdate = true;
    place();
    invalidate();

    return () => {
      world.current?.dispose();
      world.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spheres]);

  // The Rapier engine is large, so only capable computers get it, and only once somebody plays.
  useEffect(() => {
    if (tier !== 2 || still || !engaged) return;
    let active = true;
    loadRapierWorld(() => world.current!).then(
      (rapier) => {
        if (active) world.current = rapier;
        else rapier.dispose();
      },
      () => {} // Keep the light solver
    );
    return () => {
      active = false;
    };
  }, [tier, still, engaged]);

  /** Where the pointer's line of sight crosses the middle of the cube, in cube coordinates. */
  const aim = (x: number, y: number) => {
    const g = cube.current!;
    parts.ray.setFromCamera(parts.ndc.set(x, y), camera);
    camera.getWorldDirection(parts.plane.normal);
    parts.plane.constant = 0;
    if (!parts.ray.ray.intersectPlane(parts.plane, parts.point)) return false;
    g.worldToLocal(parts.point);
    return Math.max(Math.abs(parts.point.x), Math.abs(parts.point.y), Math.abs(parts.point.z)) < SIZE * 0.75;
  };

  useFrame((_, delta) => {
    const g = cube.current;
    const w = world.current;
    if (!g || !w || still) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const t = touch.current;

    const px = t.inside ? t.x : 0;
    const py = t.inside ? t.y : 0;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, TILT.y + Math.sin(time.current * 0.25) * 0.22 + px * 0.38, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, TILT.x + Math.sin(time.current * 0.33) * 0.05 - py * 0.22, 3, dt);
    g.position.y = Math.sin(time.current * 0.8) * 0.06;
    g.updateMatrixWorld();

    const p = parts.pusher;
    p.active = t.inside && aim(t.x, t.y);
    if (p.active) {
      p.x = parts.point.x;
      p.y = parts.point.y;
      p.z = parts.point.z;
    }
    if (t.clicked) {
      if (aim(t.clicked.x, t.clicked.y)) {
        w.burst(parts.point.x, parts.point.y, parts.point.z);
        pulse.current = 1;
      }
      t.clicked = null;
    }
    w.update(dt, p);
    place();
    pulse.current = THREE.MathUtils.damp(pulse.current, 0, 3.5, dt);
    parts.front.uniforms.uPulse.value = parts.back.uniforms.uPulse.value = pulse.current;

    // If this device cannot keep up, quietly step down one quality level.
    const s = speed.current;
    if (s.warm < 60) s.warm++;
    else if (delta < 0.25) {
      s.frames++;
      s.total += delta;
      if (s.frames >= 90) {
        if (s.total / s.frames > 1 / 45) {
          onSlow();
          s.warm = 0;
        }
        s.frames = s.total = 0;
      }
    }
  });

  return (
    <>
      <directionalLight position={[3, 5, 4]} intensity={dark ? 1.6 : 2.2} />
      <pointLight position={[-3, 1, 3]} intensity={14} color="#00DDF5" />
      <pointLight position={[3, -2, 2]} intensity={14} color="#A566FF" />

      {/* Soft pool of light under the cube */}
      <mesh position={[0, -1.92, -0.4]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.4, 2.2, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={blob} color={dark ? "#5b4bd6" : "#64748b"} transparent opacity={dark ? 0.3 : 0.35} depthWrite={false} />
      </mesh>

      <group ref={cube} rotation={[TILT.x, TILT.y, 0]}>
        <mesh geometry={parts.box} material={parts.back} renderOrder={1} />

        <instancedMesh key={`shadow-${spheres}`} ref={shadows} args={[undefined, undefined, spheres]} frustumCulled={false} renderOrder={2}>
          <planeGeometry />
          <meshBasicMaterial map={blob} color="#02040a" transparent opacity={0.5} depthWrite={false} />
        </instancedMesh>

        <instancedMesh key={`ball-${spheres}`} ref={balls} args={[undefined, undefined, spheres]} frustumCulled={false}>
          <sphereGeometry args={[1, detail, Math.round(detail * 0.7)]} />
          {tier === 0 ? (
            <meshStandardMaterial envMap={studio} envMapIntensity={1.1} roughness={0.16} metalness={0.25} />
          ) : (
            <meshPhysicalMaterial envMap={studio} envMapIntensity={1.15} roughness={0.28} metalness={0.2} clearcoat={1} clearcoatRoughness={0.04} />
          )}
        </instancedMesh>

        {/* Glass walls: reflections over see-through glass, plus an inner face that shows their thickness.
            (Three's real transmission turns milky on a see-through canvas and needs a second render pass.) */}
        <mesh geometry={parts.box} renderOrder={3}>
          <meshStandardMaterial
            envMap={studio}
            envMapIntensity={dark ? 1.7 : 1.2}
            color={dark ? "#101c30" : "#b9d3ea"}
            roughness={0.04}
            metalness={0.9}
            transparent
            opacity={0.2}
            depthWrite={false}
          />
        </mesh>
        {tier > 0 && <mesh geometry={parts.box} material={parts.inner} scale={(INNER * 2) / SIZE} renderOrder={3} />}
        <mesh geometry={parts.box} material={parts.front} scale={1.002} renderOrder={4} />
      </group>
    </>
  );
}

// ---------------------------------------------------------------- component

export default function GlassCube({ dark, reducedMotion }: { dark: boolean; reducedMotion: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const touch = useRef<Touch>({ inside: false, x: 0, y: 0, clicked: null });
  const [tier, setTier] = useState<Tier | null>(null);
  const [failed, setFailed] = useState(false);
  const [running, setRunning] = useState(true);
  const [engaged, setEngaged] = useState(false);

  useEffect(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) {
      setFailed(true);
      return;
    }
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    setTier(firstTier());
  }, []);

  // Stop drawing and physics when the cube is off screen or the tab is hidden.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let seen = true;
    const update = () => setRunning(seen && !document.hidden);
    const observer = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      update();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const locate = (e: { clientX: number; clientY: number }) => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) };
  };

  if (failed) return <CubeFallback />;

  return (
    <div
      ref={wrap}
      {...(reducedMotion
        ? { role: "img", "aria-label": "Glass cube holding cyan and purple spheres" }
        : { role: "button", tabIndex: 0, "aria-label": "Interactive glass cube filled with spheres. Press Enter to scatter them." })}
      data-roki-ok
      data-cube-quality={tier ?? undefined}
      className="relative h-full w-full cursor-pointer touch-pan-y rounded-3xl select-none"
      onPointerMove={(e) => Object.assign(touch.current, locate(e), { inside: true })}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => (touch.current.inside = false)}
      onPointerCancel={() => (touch.current.inside = false)}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") touch.current.inside = false;
      }}
      onClick={(e) => (touch.current.clicked = locate(e))}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        touch.current.clicked = { x: 0, y: 0 };
      }}
    >
      {tier === null ? (
        <CubeFallback />
      ) : (
        <Canvas
          className="cube-appear"
          style={{ pointerEvents: "none" }}
          dpr={Math.min(window.devicePixelRatio || 1, TIERS[tier].dpr)}
          camera={{ position: [0, 0, 8.2], fov: 32 }}
          frameloop={reducedMotion ? "demand" : running ? "always" : "never"}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", () => setFailed(true), { once: true });
          }}
        >
          <Scene
            tier={tier}
            dark={dark}
            still={reducedMotion}
            engaged={engaged}
            touch={touch}
            onSlow={() => setTier((q) => (q ? ((q - 1) as Tier) : q))}
          />
        </Canvas>
      )}
    </div>
  );
}
