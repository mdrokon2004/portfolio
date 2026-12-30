"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "./ThemeContext";

interface Star {
  x: number;
  y: number;
  depth: number; // 0 far, 1 near
  size: number;
  tint: number;
  twinkle: number;
  phase: number;
}

const DARK_TINTS = ["#ffffff", "#9beeff", "#c4b0ff"];
const LIGHT_TINTS = ["#0284c7", "#7c3aed", "#64748b"];

/** One soft glowing dot per colour, drawn once and then stamped, which is cheap. */
function makeSprites(tints: string[]) {
  return tints.map((tint) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "#ffffff");
    r.addColorStop(0.08, tint);
    r.addColorStop(0.22, `${tint}55`);
    r.addColorStop(1, `${tint}00`);
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return c;
  });
}

export function LivingBackground() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const sprites = makeSprites(isDark ? DARK_TINTS : LIGHT_TINTS);
    const strength = isDark ? 1 : 0.5;

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let raf = 0;
    let last = 0;
    let time = 0;
    let scroll = window.scrollY;
    let busyUntil = 0;
    const pointer = { x: -999, y: -999, px: 0, py: 0, tx: 0, ty: 0 };
    let comet: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextComet = 2.5;

    const resize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      // Phones resize when the address bar hides; keep the same sky unless the width changes.
      const rebuild = nw !== w || !stars.length;
      w = nw;
      h = nh;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild) {
        const count = Math.round(Math.min(190, Math.max(60, (w * h) / 7500)));
        stars = Array.from({ length: count }, () => {
          const depth = Math.random() ** 2;
          return {
            x: Math.random(),
            y: Math.random(),
            depth,
            size: 3.5 + depth * 11 + Math.random() * 3,
            tint: Math.floor(Math.random() * 3),
            twinkle: 0.5 + Math.random() * 1.8,
            phase: Math.random() * 6.28,
          };
        });
      }
      draw(0);
    };

    const draw = (dt: number) => {
      time += dt;
      pointer.px += (pointer.tx - pointer.px) * Math.min(1, dt * 3);
      pointer.py += (pointer.ty - pointer.py) * Math.min(1, dt * 3);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

      const near: [number, number, number][] = [];
      const m = 24;
      for (const s of stars) {
        const speed = 0.25 + s.depth;
        let x = s.x * w + time * speed * 5 - pointer.px * s.depth * 26;
        let y = s.y * h - time * speed * 2.5 - scroll * (0.03 + s.depth * 0.16) - pointer.py * s.depth * 26;
        x = ((((x + m) % (w + m * 2)) + w + m * 2) % (w + m * 2)) - m;
        y = ((((y + m) % (h + m * 2)) + h + m * 2) % (h + m * 2)) - m;
        const pulse = 0.55 + 0.45 * Math.sin(time * s.twinkle + s.phase);
        ctx.globalAlpha = strength * (0.35 + s.depth * 0.6) * pulse;
        const size = s.size * (0.85 + pulse * 0.3);
        ctx.drawImage(sprites[s.tint], x - size / 2, y - size / 2, size, size);
        if (fine) {
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          if (d < 150) near.push([x, y, 1 - d / 150]);
        }
      }

      // Stars near the mouse join up into a small constellation.
      if (near.length) {
        ctx.strokeStyle = isDark ? "#5fe9ff" : "#0284c7";
        ctx.lineWidth = 0.8;
        for (const [x, y, a] of near) {
          ctx.globalAlpha = a * 0.4 * strength;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      }

      // Shooting star
      if (!reduced && isDark) {
        if (!comet && time > nextComet) {
          comet = {
            x: w * (0.25 + Math.random() * 0.75),
            y: h * Math.random() * 0.35,
            vx: -(420 + Math.random() * 260),
            vy: 190 + Math.random() * 120,
            life: 1,
          };
        }
        if (comet) {
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;
          comet.life -= dt * 0.9;
          if (comet.life <= 0) {
            comet = null;
            nextComet = time + 4 + Math.random() * 6;
          } else {
            const tx = comet.x - comet.vx * 0.24;
            const ty = comet.y - comet.vy * 0.24;
            const g = ctx.createLinearGradient(comet.x, comet.y, tx, ty);
            g.addColorStop(0, "#ffffff");
            g.addColorStop(0.25, "#6eeaff");
            g.addColorStop(1, "#a566ff00");
            ctx.globalAlpha = Math.sin(comet.life * Math.PI) * 0.9;
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(comet.x, comet.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
            ctx.drawImage(sprites[1], comet.x - 9, comet.y - 9, 18, 18);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // Full speed while the visitor scrolls or moves; about 30 frames a second otherwise.
      if (now < busyUntil || now - last > 30) {
        draw(Math.min(0.06, (now - last) / 1000));
        last = now;
      }
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      scroll = window.scrollY;
      busyUntil = performance.now() + 200;
    };
    const onPointer = (e: PointerEvent) => {
      if (!fine || reduced) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.tx = e.clientX / w - 0.5;
      pointer.ty = e.clientY / h - 0.5;
      busyUntil = performance.now() + 200;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    if (!reduced) window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", start);
    };
  }, [isDark]);

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora aurora-cyan" />
      <div className="aurora aurora-violet" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
