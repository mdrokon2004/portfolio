"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "./ThemeContext";

export function LivingBackground() {
  const { theme } = useTheme();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollRatio, setScrollRatio] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollRatio(max > 0 ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const isFine = window.matchMedia("(pointer: fine)").matches;
    const onPointer = (e: PointerEvent) => {
      if (mq.matches || !isFine) return;
      setPointer({
        x: (e.clientX / window.innerWidth - 0.5) * 28,
        y: (e.clientY / window.innerHeight - 0.5) * 28,
      });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const isDark = theme === "dark";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Primary Cyan Ambient Orb */}
      <div
        className={reducedMotion ? "" : "animate-orb-slow"}
        style={{
          position: "absolute",
          top: `${-12 + scrollRatio * 18}%`,
          left: `${12 + scrollRatio * 10}%`,
          width: "36rem",
          height: "36rem",
          borderRadius: "9999px",
          background: isDark
            ? "radial-gradient(circle, rgba(0,229,255,0.12) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(2,132,199,0.12) 0%, transparent 70%)",
          transform: reducedMotion ? undefined : `translate3d(${pointer.x}px, ${pointer.y}px, 0)`,
          transition: "transform 0.5s ease-out",
        }}
      />

      {/* Secondary Violet Ambient Orb */}
      <div
        style={{
          position: "absolute",
          bottom: `${-10 + scrollRatio * 20}%`,
          right: `${8 - scrollRatio * 8}%`,
          width: "34rem",
          height: "34rem",
          borderRadius: "9999px",
          background: isDark
            ? "radial-gradient(circle, rgba(139,92,246,0.13) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)",
          transform: reducedMotion ? undefined : `translate3d(${-pointer.x * 0.8}px, ${-pointer.y * 0.8}px, 0)`,
          transition: "transform 0.6s ease-out",
        }}
      />
    </div>
  );
}
