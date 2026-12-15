"use client";

import React, { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/data/portfolio";

interface CinematicLoaderProps {
  onComplete: () => void;
}

const STAGES = [
  { pct: 28, label: "Initializing Obsidian & Pearl glass tokens" },
  { pct: 62, label: "Loading typography & verified assets" },
  { pct: 88, label: "Calibrating Data Alchemy 3D scene" },
  { pct: 100, label: "Entering the Digital Dimension" },
];

export function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState(STAGES[0].label);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem("rokon-intro-seen") === "1";
    } catch {
      alreadySeen = false;
    }

    if (reduced || alreadySeen || inIframe) {
      onComplete();
      return;
    }

    setVisible(true);
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      setStageText(STAGES[3].label);
      try {
        sessionStorage.setItem("rokon-intro-seen", "1");
      } catch {
        // Ignore storage errors
      }
      setTimeout(() => {
        if (cancelled) return;
        setExiting(true);
        setTimeout(() => {
          if (cancelled) return;
          setVisible(false);
          onComplete();
        }, 480);
      }, 220);
    };

    // Real readiness stages + safe maximum timeout (2.4s)
    const t1 = setTimeout(() => {
      if (!cancelled) {
        setProgress(STAGES[0].pct);
        setStageText(STAGES[0].label);
      }
    }, 180);

    const fontsReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    const t2 = setTimeout(() => {
      if (!cancelled) {
        setProgress(STAGES[1].pct);
        setStageText(STAGES[1].label);
      }
    }, 650);

    const t3 = setTimeout(() => {
      if (!cancelled) {
        setProgress(STAGES[2].pct);
        setStageText(STAGES[2].label);
      }
    }, 1250);

    Promise.race([
      Promise.all([fontsReady, new Promise((res) => setTimeout(res, 1750))]),
      new Promise((res) => setTimeout(res, 2400)),
    ]).then(() => {
      finish();
    });

    // Absolute safety fallback
    const hardTimeout = setTimeout(finish, 2800);

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(hardTimeout);
    };
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading ROKON.DEV portfolio"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#07090F] px-6 text-[#F1F5F9] transition-all duration-500 ${
        exiting ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#00E5FF]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute translate-x-24 translate-y-16 h-64 w-64 rounded-full bg-[#8B5CF6]/14 blur-[120px]"
      />

      <div className="liquid-glass-strong relative flex w-full max-w-md flex-col items-center rounded-3xl p-8 text-center shadow-2xl">
        {/* Custom ROKON.DEV Geometric Emblem + Mini Chibi ROKI */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
          <svg
            viewBox="0 0 80 80"
            className="h-20 w-20"
            aria-hidden="true"
          >
            <rect
              x="6"
              y="6"
              width="68"
              height="68"
              rx="18"
              fill="#0B101B"
              stroke="#00E5FF"
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Minimal R-shaped geometric symbol */}
            <path
              d="M27 54V26H43C48.5 26 52 29.3 52 34.5C52 39.2 48.8 42.3 44 43L53 54H45.2L37.2 43.5H33V54H27ZM33 38.2H42.2C44.8 38.2 46.2 36.8 46.2 34.6C46.2 32.4 44.8 31.1 42.2 31.1H33V38.2Z"
              fill="#F1F5F9"
            />
            {/* Glowing Data Particle */}
            <circle cx="57" cy="24" r="4" fill="#00E5FF" className="animate-pulse" />
          </svg>

          {/* Mini Chibi ROKI peeking beside the emblem */}
          <div
            aria-hidden="true"
            className="absolute -right-2 -bottom-1 flex h-10 w-10 items-center justify-center rounded-full border border-[#8B5CF6]/40 bg-[#151B28] shadow-lg animate-bounce"
          >
            <svg viewBox="0 0 40 40" className="h-7 w-7">
              <path d="M10 17L13 8L19 14H21L27 8L30 17" fill="#F8FAFC" />
              <ellipse cx="20" cy="23" rx="11" ry="9" fill="#F8FAFC" />
              <circle cx="16" cy="22" r="2.2" fill="#00E5FF" />
              <circle cx="24" cy="22" r="2.2" fill="#00E5FF" />
              <path d="M18.5 25.5Q20 27 21.5 25.5" stroke="#8B5CF6" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <span className="font-display text-xs font-bold tracking-[0.28em] text-[#00E5FF]">
          {SITE_CONFIG.brand}
        </span>

        <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Welcome to Rokon&apos;s World
        </h2>

        {/* Progress Bar & Percentage */}
        <div className="mt-6 w-full">
          <div className="mb-2 flex items-center justify-between font-mono text-xs">
            <span className="truncate pr-2 text-slate-300">{stageText}</span>
            <span className="font-bold text-[#00E5FF]">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] via-[#38BDF8] to-[#8B5CF6] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              sessionStorage.setItem("rokon-intro-seen", "1");
            } catch {
              // Ignore
            }
            setVisible(false);
            onComplete();
          }}
          className="mt-5 text-[11px] font-medium text-slate-400 underline-offset-4 hover:text-white hover:underline"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
