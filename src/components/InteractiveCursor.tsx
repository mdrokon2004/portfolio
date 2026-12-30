"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "./ThemeContext";

export function InteractiveCursor() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const haloRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let rafId = 0;
    const loop = () => {
      current.current.x += (target.current.x - current.current.x) * 0.18;
      current.current.y += (target.current.y - current.current.y) * 0.18;
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;

      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (el?.closest("[data-no-custom-cursor='true']")) {
        setHidden(true);
      } else {
        setHidden(false);
        setHoveringInteractive(Boolean(el?.closest("a, button, [role='button']")));
      }
    };

    const onLeave = () => setHidden(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled || hidden) return null;

  const isDark = theme === "dark";

  return (
    <div
      ref={haloRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 z-[70] transition-opacity duration-200"
      style={{
        width: hoveringInteractive ? "52px" : "34px",
        height: hoveringInteractive ? "52px" : "34px",
        borderRadius: "9999px",
        border: isDark
          ? "1px solid rgba(0, 221, 245, 0.35)"
          : "1px solid rgba(2, 132, 199, 0.35)",
        background: hoveringInteractive
          ? isDark
            ? "radial-gradient(circle, rgba(0,221,245,0.16) 0%, transparent 72%)"
            : "radial-gradient(circle, rgba(2,132,199,0.14) 0%, transparent 72%)"
          : isDark
            ? "radial-gradient(circle, rgba(165,102,255,0.1) 0%, transparent 72%)"
            : "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 72%)",
        transitionProperty: "width, height, background, border-color, opacity",
        transitionDuration: "200ms",
      }}
    />
  );
}
