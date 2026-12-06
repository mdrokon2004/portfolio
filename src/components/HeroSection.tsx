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
      <div className="h-56 w-56 rounded-full border border-[#00E5FF]/25 bg-gradient-to-br from-[#00E5FF]/10 via-[#151B28]/80 to-[#8B5CF6]/15 blur-[1px]" />
    </div>
  ),
});

interface HeroSectionProps {
  recruiterMode: boolean;
  onOpenShare: () => void;
}

export function HeroSection({ recruiterMode, onOpenShare }: HeroSectionProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  return (
    <section
      id="home"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Subtle Ambient Dimension Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#00E5FF]/8 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#8B5CF6]/10 blur-[140px]"
      />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Identity & Primary Actions (Immediately Visible, No Waiting) */}
        <div className="relative z-10 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/25 bg-[#151B28]/75 px-3.5 py-1.5 text-xs font-medium tracking-wider text-[#00E5FF]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{SITE_CONFIG.brand}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">{SITE_CONFIG.concept}</span>
          </div>

          <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {PERSONAL_INFO.fullName}
          </h1>

          <p className="mt-3 text-base font-medium text-[#00E5FF] sm:text-lg">
            {PERSONAL_INFO.title}
          </p>

          <p className="font-display mt-2 text-lg font-semibold text-slate-200 sm:text-xl">
            {SITE_CONFIG.tagline}
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {PERSONAL_INFO.intro}
          </p>

          {/* Primary CTAs */}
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
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#151B28]/90 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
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
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#151B28]/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-[#00E5FF]/40 hover:text-white"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#151B28]/60 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-[#00E5FF]/40 hover:text-white"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>

            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-2 rounded-lg border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-[#8B5CF6] hover:text-white"
            >
              <Share2 className="h-4 w-4 text-[#C4B5FD]" />
              Share Portfolio
            </button>
          </div>
        </div>

        {/* Interactive 3D Sculpture (or lightweight fallback in Recruiter Mode) */}
        <div className="relative h-[320px] w-full sm:h-[380px] lg:col-span-5 lg:h-[460px]">
          {recruiterMode ? (
            <div className="glass-panel flex h-full w-full flex-col items-center justify-center rounded-3xl p-8 text-center">
              <div className="text-xs font-semibold tracking-[0.2em] text-[#00E5FF]">
                RECRUITER MODE ACTIVE
              </div>
              <p className="mt-3 text-sm text-slate-300">
                3D animations are minimized for fast scanning and print readiness.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs text-slate-300">
                <span className="rounded-full border border-white/10 bg-[#07090F]/70 px-3 py-1">
                  B.Sc. in CSE · DIU
                </span>
                <span className="rounded-full border border-white/10 bg-[#07090F]/70 px-3 py-1">
                  3 Part-Time AI Data Roles
                </span>
                <span className="rounded-full border border-white/10 bg-[#07090F]/70 px-3 py-1">
                  {PERSONAL_INFO.location}
                </span>
              </div>
            </div>
          ) : (
            <HeroScene3D reducedMotion={reducedMotion} />
          )}
        </div>
      </div>
    </section>
  );
}
