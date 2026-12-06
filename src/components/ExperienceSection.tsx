"use client";

import React, { useState } from "react";
import { Briefcase, Calendar, ExternalLink } from "lucide-react";
import { EXPERIENCE } from "@/data/portfolio";

export function ExperienceSection({ recruiterMode }: { recruiterMode: boolean }) {
  const [selectedId, setSelectedId] = useState<string>(EXPERIENCE[0].id);
  const selected = EXPERIENCE.find((e) => e.id === selectedId) ?? EXPERIENCE[0];

  return (
    <section id="experience" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00E5FF] uppercase">
            02 · Career Orbit
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Professional Experience
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Practical industry experience in AI data annotation and image labeling alongside
            undergraduate engineering studies.
          </p>
        </div>

        {/* Desktop Interactive Career Orbit (hidden in Recruiter Mode for fast scanning) */}
        {!recruiterMode && (
          <div className="mb-12 hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="glass-panel relative flex h-[380px] items-center justify-center rounded-3xl lg:col-span-6">
              {/* Orbital Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-72 w-72 rounded-full border border-dashed border-[#00E5FF]/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-44 w-44 rounded-full border border-[#8B5CF6]/30"
              />
              <div className="z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#00E5FF]/40 bg-[#07090F] text-center shadow-[0_0_32px_rgba(0,229,255,0.18)]">
                <Briefcase className="h-5 w-5 text-[#00E5FF]" />
                <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                  AI Data
                </span>
              </div>

              {/* 3 Orbital Company Nodes */}
              {EXPERIENCE.map((item, idx) => {
                const positions = [
                  "top-8 left-1/2 -translate-x-1/2",
                  "bottom-10 left-10",
                  "bottom-10 right-10",
                ];
                const isActive = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`absolute ${positions[idx]} z-20 flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? "border-[#00E5FF] bg-[#0B101B] shadow-[0_0_24px_rgba(0,229,255,0.25)]"
                        : "border-white/15 bg-[#151B28]/90 hover:border-white/30"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1 ${
                        item.logoLightBg ? "bg-slate-100" : "bg-[#07090F]"
                      }`}
                    >
                      <img
                        src={item.logo}
                        alt={`${item.company} logo`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">{item.company}</div>
                      <div className="text-[11px] text-[#00E5FF]">{item.role}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Orbit Detail Panel */}
            <div className="glass-panel rounded-3xl p-8 lg:col-span-6">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 p-2 ${
                    selected.logoLightBg ? "bg-slate-100" : "bg-[#07090F]"
                  }`}
                >
                  <img
                    src={selected.logo}
                    alt={`${selected.company} official logo`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">{selected.company}</h3>
                  <p className="text-sm font-medium text-[#00E5FF]">{selected.role}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 font-medium text-[#E2E8F0]">
                  {selected.type}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07090F]/70 px-3 py-1">
                  <Calendar className="h-3.5 w-3.5 text-[#00E5FF]" />
                  {selected.duration}
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-300">{selected.focus}</p>

              <div className="mt-6">
                <a
                  href={selected.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
                >
                  Visit Company Website
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Accessible Career Cards / Mobile Vertical Timeline */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {EXPERIENCE.map((item) => (
            <article
              key={item.id}
              className="glass-panel flex flex-col justify-between rounded-2xl p-6 transition hover:border-[#00E5FF]/35"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 p-1.5 ${
                      item.logoLightBg ? "bg-slate-100" : "bg-[#07090F]"
                    }`}
                  >
                    <img
                      src={item.logo}
                      alt={`${item.company} logo`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{item.company}</h3>
                    <p className="text-xs font-medium text-[#00E5FF]">{item.role}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-300">
                  <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 font-medium">
                    {item.type}
                  </span>
                  <span className="rounded-full border border-white/10 bg-[#07090F]/60 px-2.5 py-0.5">
                    {item.duration}
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-300">{item.focus}</p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <a
                  href={item.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-[#00E5FF]"
                >
                  {item.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
