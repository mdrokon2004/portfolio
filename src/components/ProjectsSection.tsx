"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Calculator,
  Code2,
  Eye,
  Github,
  Network,
  PackageSearch,
  ShoppingBag,
  Terminal,
  X,
} from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/portfolio";
import { LiquidGlassCard } from "./LiquidGlassCard";

function ConceptualPreview({ type, title }: { type: ProjectItem["previewType"]; title: string }) {
  const iconMap = {
    ecommerce: <ShoppingBag className="h-7 w-7 text-[#00E5FF]" />,
    "lost-found": <PackageSearch className="h-7 w-7 text-[#00E5FF]" />,
    "c-system": <Code2 className="h-7 w-7 text-[#8B5CF6]" />,
    network: <Network className="h-7 w-7 text-[#8B5CF6]" />,
    numerical: <Calculator className="h-7 w-7 text-[#00E5FF]" />,
    regex: <Terminal className="h-7 w-7 text-[#8B5CF6]" />,
  };

  return (
    <div className="relative flex h-44 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0B101B] via-[#151B28] to-[#07090F] p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-8 h-32 w-32 rounded-full bg-[#00E5FF]/10 blur-2xl"
      />
      <div className="flex items-center justify-between">
        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
          Conceptual Preview
        </span>
        {iconMap[type]}
      </div>
      <div>
        <div className="font-display text-lg font-bold text-white/95">{title}</div>
        <div className="mt-1 h-1 w-16 rounded-full bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6]" />
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  return (
    <section id="projects" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00E5FF] uppercase">
            04 · Cinematic Showcase
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Featured Projects
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Selected web development, academic programming, system design, and network simulation
            work.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <LiquidGlassCard
              key={project.id}
              className="flex flex-col justify-between rounded-2xl p-6 transition hover:border-[#00E5FF]/35"
            >
              <div>
                <ConceptualPreview type={project.previewType} title={project.title} />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-[#00E5FF] uppercase">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-white/15 bg-[#07090F]/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {project.status}
                  </span>
                </div>

                <h3 className="font-display mt-2 text-xl font-bold text-white">{project.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{project.overview}</p>

                {project.disclaimer && (
                  <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>{project.disclaimer}</span>
                  </p>
                )}

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-white/10 bg-[#07090F]/70 px-2.5 py-1 text-[11px] text-slate-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Project Details
                </button>

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-pill inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition hover:border-[#00E5FF]/50"
                  >
                    <Github className="h-3.5 w-3.5" />
                    View Source Code
                  </a>
                )}

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-3.5 py-2 text-xs font-semibold text-[#07090F] transition hover:brightness-110"
                  >
                    Live Website
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.title} Details`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="glass-panel-strong max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-[#00E5FF] uppercase">
                  {selectedProject.category} · {selectedProject.status}
                </span>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-300">
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Overview
                </h4>
                <p className="mt-1 leading-relaxed">{selectedProject.overview}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Project Objective
                </h4>
                <p className="mt-1 leading-relaxed">{selectedProject.objective}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Personal Contribution
                </h4>
                <p className="mt-1 leading-relaxed">{selectedProject.contribution}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Technologies
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/10 bg-[#07090F] px-3 py-1 text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.disclaimer && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {selectedProject.disclaimer}
                </div>
              )}
            </div>

            {(selectedProject.liveUrl || selectedProject.repoUrl) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-4">
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-pill inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition hover:border-[#00E5FF]/50"
                  >
                    <Github className="h-4 w-4" />
                    View Source Code
                  </a>
                )}
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00E5FF] px-4 py-2.5 text-xs font-semibold text-[#07090F] transition hover:brightness-110"
                  >
                    Open Live Demo
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
