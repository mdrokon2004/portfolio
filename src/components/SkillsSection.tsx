"use client";

import React, { useState } from "react";
import {
  Brain,
  Code2,
  Database,
  Globe,
  Network,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import { LiquidGlassCard } from "./LiquidGlassCard";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  programming: <Code2 className="h-5 w-5 text-[#00DDF5]" />,
  web: <Globe className="h-5 w-5 text-[#A566FF]" />,
  "ai-data": <Database className="h-5 w-5 text-[#A566FF]" />,
  "dev-tools": <Terminal className="h-5 w-5 text-[#00DDF5]" />,
  networking: <Network className="h-5 w-5 text-[#A566FF]" />,
  "software-creative": <Wrench className="h-5 w-5 text-[#00DDF5]" />,
  professional: <Brain className="h-5 w-5 text-[#A566FF]" />,
};

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const visibleCategories =
    activeCategory === "all"
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <section id="skills" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00DDF5] uppercase">
              03 · Skill Galaxy
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Technical &amp; Professional Skills
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Verified capabilities across programming, web development, AI data workflows, networking, and
              creative software tools.
            </p>
          </div>

          {/* Interactive Galaxy Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex flex-wrap gap-2"
          >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === "all"
                    ? "border-[#00DDF5] bg-[#00DDF5]/15 text-[#00DDF5]"
                    : "border-white/10 bg-[#141C28]/70 text-slate-300 hover:border-white/25"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                All Clusters
              </button>
              {SKILL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    activeCategory === cat.id
                      ? "border-[#00DDF5] bg-[#00DDF5]/15 text-[#00DDF5]"
                      : "border-white/10 bg-[#141C28]/70 text-slate-300 hover:border-white/25"
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((category) => (
            <LiquidGlassCard
              key={category.id}
              className="flex flex-col justify-between rounded-2xl p-6 transition hover:border-[#00DDF5]/35"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#080D14]">
                    {CATEGORY_ICONS[category.id]}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{category.title}</h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  {category.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg border border-white/10 bg-[#080D14]/80 px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
