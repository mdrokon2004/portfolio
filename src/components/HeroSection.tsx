"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  Share2,
} from "lucide-react";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";
import { CubeFallback } from "./hero/CubeFallback";
import { useTheme } from "./ThemeContext";

const GlassCube = dynamic(() => import("./hero/GlassCube"), { ssr: false, loading: () => <CubeFallback /> });

interface HeroSectionProps {
  onOpenShare: () => void;
  introReady?: boolean;
}

export function HeroSection({ onOpenShare, introReady = true }: HeroSectionProps) {
  const fullName = PERSONAL_INFO.fullName; // "MD. Rokonuzzaman Rokon"
  const { theme } = useTheme();
  const [cubeReady, setCubeReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [typedLength, setTypedLength] = useState(fullName.length);
  const [typingDone, setTypingDone] = useState(true);
  const [titleStep, setTitleStep] = useState(3); // 0..3 staggered reveal

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    if (mq.matches) {
      setTypedLength(fullName.length);
      setTypingDone(true);
      setTitleStep(3);
      return;
    }

    if (!introReady) return;

    // Play full-name typing animation once per page visit after loader completes
    setTypedLength(0);
    setTypingDone(false);
    setTitleStep(0);

    let index = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startDelay = setTimeout(() => {
      intervalId = setInterval(() => {
        index += 1;
        setTypedLength(index);
        if (index >= fullName.length) {
          if (intervalId) clearInterval(intervalId);
          setTypingDone(true);
          // Coordinated staggered reveal of the three professional titles
          setTimeout(() => setTitleStep(1), 120);
          setTimeout(() => setTitleStep(2), 340);
          setTimeout(() => setTitleStep(3), 560);
        }
      }, 45);
    }, 120);

    const listener = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setTypedLength(fullName.length);
        setTypingDone(true);
        setTitleStep(3);
      }
    };
    mq.addEventListener("change", listener);

    return () => {
      clearTimeout(startDelay);
      if (intervalId) clearInterval(intervalId);
      mq.removeEventListener("change", listener);
    };
  }, [fullName.length, introReady]);

  // The 3D code waits until the page itself is up and the browser has a quiet moment.
  useEffect(() => {
    if (!introReady) return;
    const idle = window.requestIdleCallback?.(() => setCubeReady(true), { timeout: 1200 });
    const timer = idle === undefined ? setTimeout(() => setCubeReady(true), 300) : undefined;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [introReady]);

  return (
    <section
      id="home"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Identity & Primary Actions */}
        <div className="relative z-10 lg:col-span-7">
          <div className="liquid-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#00DDF5]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#00DDF5]" />
            <span>{SITE_CONFIG.brand}</span>
            <span className="opacity-45">·</span>
            <span className="text-slate-300">{SITE_CONFIG.concept}</span>
          </div>

          <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
            Welcome to the portfolio of
          </p>

          {/* Zero-layout-shift Full Name Typing Animation */}
          <h1 className="font-display relative mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            <span className="sr-only">{fullName}</span>
            <span aria-hidden="true" className="invisible select-none">
              {fullName}
            </span>
            <span aria-hidden="true" className="absolute inset-0">
              <span className={typingDone ? "name-shimmer" : undefined}>
                {fullName.slice(0, typedLength)}
              </span>
              {!typingDone && (
                <span className="animate-caret ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] bg-[#00DDF5]" />
              )}
            </span>
          </h1>

          {/* Coordinated Staggered Reveal for the 3 Professional Titles */}
          <p
            aria-label={PERSONAL_INFO.title}
            className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-medium sm:text-lg"
          >
            <span
              className={`transition-all duration-500 ${
                titleStep >= 1 || reducedMotion
                  ? "translate-y-0 opacity-100 text-slate-200"
                  : "translate-y-2 opacity-0"
              }`}
            >
              Computer Science &amp; Engineering Student
            </span>
            <span
              aria-hidden="true"
              className={`text-slate-500 transition-opacity duration-300 ${
                titleStep >= 2 || reducedMotion ? "opacity-100" : "opacity-0"
              }`}
            >
              |
            </span>
            <span
              className={`transition-all duration-500 ${
                titleStep >= 2 || reducedMotion
                  ? "translate-y-0 opacity-100 text-[#00DDF5]"
                  : "translate-y-2 opacity-0"
              }`}
            >
              AI Data Annotator
            </span>
            <span
              aria-hidden="true"
              className={`text-slate-500 transition-opacity duration-300 ${
                titleStep >= 3 || reducedMotion ? "opacity-100" : "opacity-0"
              }`}
            >
              |
            </span>
            <span
              className={`transition-all duration-500 ${
                titleStep >= 3 || reducedMotion
                  ? "translate-y-0 opacity-100 text-[#A566FF]"
                  : "translate-y-2 opacity-0"
              }`}
            >
              Image Labeler
            </span>
          </p>

          <p className="font-display mt-2.5 text-lg font-semibold text-slate-200 sm:text-xl">
            {SITE_CONFIG.tagline}
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {PERSONAL_INFO.intro}
          </p>

          {/* Primary Liquid Glass CTAs (Immediately Accessible) */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="btn-shine inline-flex items-center gap-2 rounded-xl bg-[#00DDF5] px-5 py-3 text-sm font-semibold text-[#080D14] shadow-[0_0_24px_rgba(0,221,245,0.28)] transition hover:brightness-110"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="/resume/MD-Rokonuzzaman-Rokon-Resume.pdf"
              download="MD-Rokonuzzaman-Rokon-Resume.pdf"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:border-[#00DDF5]/50"
            >
              <Download className="h-4 w-4 text-[#00DDF5]" />
              Download Resume
            </a>

            <a
              href="#contact"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:border-[#A566FF]/50"
            >
              <Mail className="h-4 w-4 text-[#A566FF]" />
              Contact Me
            </a>
          </div>

          {/* Social & Share Links */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#00DDF5]/40"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#00DDF5]/40"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>

            <button
              type="button"
              onClick={onOpenShare}
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#A566FF]/50"
            >
              <Share2 className="h-4 w-4 text-[#A566FF]" />
              Share Portfolio
            </button>
          </div>
        </div>

        {/* Interactive glass physics cube */}
        <div className="relative h-[320px] w-full sm:h-[380px] lg:col-span-5 lg:h-[460px]">
          {cubeReady ? <GlassCube dark={theme === "dark"} reducedMotion={reducedMotion} /> : <CubeFallback />}
        </div>
      </div>
    </section>
  );
}
