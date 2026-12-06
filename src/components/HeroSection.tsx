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
  Sparkles,
} from "lucide-react";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";

const HeroScene3D = dynamic(() => import("./HeroScene3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="liquid-glass h-56 w-56 rounded-full" />
    </div>
  ),
});

interface HeroSectionProps {
  onOpenShare: () => void;
}

export function HeroSection({ onOpenShare }: HeroSectionProps) {
  const fullName = PERSONAL_INFO.fullName; // "MD. Rokonuzzaman Rokon"
  const [reducedMotion, setReducedMotion] = useState(false);
  const [typedLength, setTypedLength] = useState(fullName.length);
  const [typingDone, setTypingDone] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    if (mq.matches) {
      setTypedLength(fullName.length);
      setTypingDone(true);
      return;
    }

    // Play typing animation once per page visit
    setTypedLength(0);
    setTypingDone(false);

    let index = 0;
    const startDelay = setTimeout(() => {
      const interval = setInterval(() => {
        index += 1;
        setTypedLength(index);
        if (index >= fullName.length) {
          clearInterval(interval);
          setTypingDone(true);
        }
      }, 48);
      return () => clearInterval(interval);
    }, 180);

    const listener = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setTypedLength(fullName.length);
        setTypingDone(true);
      }
    };
    mq.addEventListener("change", listener);

    return () => {
      clearTimeout(startDelay);
      mq.removeEventListener("change", listener);
    };
  }, [fullName.length]);

  return (
    <section
      id="home"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Identity & Primary Actions */}
        <div className="relative z-10 lg:col-span-7">
          <div className="liquid-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#00E5FF]">
            <Sparkles className="h-3.5 w-3.5" />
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
            {/* Invisible placeholder reserves exact height & width to prevent CLS */}
            <span aria-hidden="true" className="invisible select-none">
              {fullName}
            </span>
            <span aria-hidden="true" className="absolute inset-0">
              {fullName.slice(0, typedLength)}
              {!typingDone && (
                <span className="animate-caret ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] bg-[#00E5FF]" />
              )}
            </span>
          </h1>

          <p
            className={`mt-3 text-base font-medium text-[#00E5FF] transition-opacity duration-500 sm:text-lg ${
              typingDone || reducedMotion ? "opacity-100" : "opacity-80"
            }`}
          >
            {PERSONAL_INFO.title}
          </p>

          <p className="font-display mt-2 text-lg font-semibold text-slate-200 sm:text-xl">
            {SITE_CONFIG.tagline}
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {PERSONAL_INFO.intro}
          </p>

          {/* Primary Liquid Glass CTAs (Immediately Accessible) */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00E5FF] px-5 py-3 text-sm font-semibold text-[#07090F] shadow-[0_0_24px_rgba(0,229,255,0.28)] transition hover:brightness-110"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="/resume/MD-Rokonuzzaman-Rokon-Resume.pdf"
              download="MD-Rokonuzzaman-Rokon-Resume.pdf"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:border-[#00E5FF]/50"
            >
              <Download className="h-4 w-4 text-[#00E5FF]" />
              Download Resume
            </a>

            <a
              href="#contact"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:border-[#8B5CF6]/50"
            >
              <Mail className="h-4 w-4 text-[#8B5CF6]" />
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
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#00E5FF]/40"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#00E5FF]/40"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>

            <button
              type="button"
              onClick={onOpenShare}
              className="liquid-pill inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-[#8B5CF6]/50"
            >
              <Share2 className="h-4 w-4 text-[#8B5CF6]" />
              Share Portfolio
            </button>
          </div>
        </div>

        {/* Interactive 3D Liquid Intelligence Sculpture */}
        <div className="relative h-[320px] w-full sm:h-[380px] lg:col-span-5 lg:h-[460px]">
          <HeroScene3D reducedMotion={reducedMotion} />
        </div>
      </div>
    </section>
  );
}
