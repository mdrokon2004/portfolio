"use client";

import React, { useEffect, useState } from "react";
import { Award, BookOpen, GraduationCap, Shield, X, ZoomIn } from "lucide-react";
import { ACTIVITIES, CERTIFICATES, CertificateItem, EDUCATION } from "@/data/portfolio";
import { LiquidGlassCard } from "./LiquidGlassCard";

export function EducationAndAchievementsSection() {
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCert]);

  return (
    <>
      {/* Education Section */}
      <section id="education" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00E5FF] uppercase">
              06 · Academic Journey
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Education
            </h2>
          </div>

          <div className="relative space-y-6 border-l border-white/15 pl-6 sm:pl-8">
            {EDUCATION.map((item, idx) => (
              <div key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#07090F] sm:-left-[39px] ${
                    idx === 0 ? "bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" : "bg-[#8B5CF6]"
                  }`}
                />
                <div className="glass-panel rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00E5FF]">
                        <GraduationCap className="h-4 w-4" />
                        <span>{item.field}</span>
                      </div>
                      <h3 className="font-display mt-1.5 text-xl font-bold text-white">
                        {item.institution}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">{item.degree}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-[#07090F]/80 px-3 py-1 text-xs font-medium text-slate-200">
                        {item.statusOrYear}
                      </span>
                      {item.gpa && (
                        <span className="rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                          {item.gpa}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements, Activities & Certificate Gallery */}
      <section id="achievements" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#8B5CF6] uppercase">
              07 · Activities &amp; Certificates
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Achievements &amp; Participation
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Confirmed university lab training, bootcamps, and contest participation records.
            </p>
          </div>

          {/* Confirmed Activities Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ACTIVITIES.map((act) => (
              <div key={act.id} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#E2E8F0]">
                    {act.category}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{act.year}</span>
                </div>
                <h3 className="font-display mt-3 text-base font-bold text-white">{act.title}</h3>
                <p className="mt-1 text-xs font-medium text-[#00E5FF]">{act.organizer}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{act.description}</p>
              </div>
            ))}
          </div>

          {/* Real Certificate Gallery */}
          <div className="mt-14">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Award className="h-5 w-5 text-[#00E5FF]" />
                <h3 className="font-display text-xl font-bold text-white">
                  Certificate Gallery
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Shield className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Student IDs permanently redacted for public privacy
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {CERTIFICATES.map((cert) => (
                <LiquidGlassCard
                  key={cert.id}
                  className="group rounded-2xl p-4 transition hover:border-[#00E5FF]/45"
                >
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    aria-label={`Expand ${cert.title} certificate`}
                    className="relative block w-full overflow-hidden rounded-xl border border-white/10 bg-white text-left"
                  >
                    <img
                      src={cert.image}
                      alt={`${cert.title} participation certificate`}
                      className="aspect-[841/595] w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#07090F]/90 px-3.5 py-1.5 text-xs font-semibold text-[#00E5FF] shadow-lg">
                        <ZoomIn className="h-3.5 w-3.5" />
                        Click to expand
                      </span>
                    </div>
                  </button>

                  <div className="mt-4 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-[#00E5FF] uppercase">
                        {cert.year}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <BookOpen className="h-3 w-3" />
                        Participation
                      </span>
                    </div>
                    <h4 className="font-display mt-1 text-base font-bold text-white">
                      {cert.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-300">{cert.subtitle}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{cert.issuer}</p>
                  </div>
                </LiquidGlassCard>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certificate Lightbox Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="glass-panel-strong relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#00E5FF]">{activeCert.year}</span>
                <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                  {activeCert.title}
                </h3>
                <p className="text-xs text-slate-300">{activeCert.issuer}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close certificate preview"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/15 bg-white">
              <img
                src={activeCert.image}
                alt={activeCert.title}
                className="mx-auto max-h-[68vh] w-full object-contain"
              />
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">{activeCert.note}</p>
          </div>
        </div>
      )}
    </>
  );
}
