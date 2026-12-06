"use client";

import React, { useEffect, useState } from "react";
import { Briefcase, Printer } from "lucide-react";
import { Navbar } from "./Navbar";
import { SearchPalette } from "./SearchPalette";
import { ShareDialog } from "./ShareDialog";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { ExperienceSection } from "./ExperienceSection";
import { SkillsSection } from "./SkillsSection";
import { ProjectsSection } from "./ProjectsSection";
import { AnnotationLabSection } from "./AnnotationLabSection";
import { EducationAndAchievementsSection } from "./EducationAndAchievementsSection";
import { ResearchAndGithubSection } from "./ResearchAndGithubSection";
import { ContactAndFooter } from "./ContactAndFooter";
import { RokiCompanion } from "./RokiCompanion";

export function PortfolioApp() {
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Support shareable ?mode=recruiter URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "recruiter") {
      setRecruiterMode(true);
    }
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleRecruiterMode = () => {
    setRecruiterMode((prev) => {
      const next = !prev;
      const url = new URL(window.location.href);
      if (next) {
        url.searchParams.set("mode", "recruiter");
      } else {
        url.searchParams.delete("mode");
      }
      window.history.replaceState({}, "", url.toString());
      return next;
    });
  };

  return (
    <div className="bg-grid-dimension relative min-h-screen">
      <Navbar
        recruiterMode={recruiterMode}
        onToggleRecruiterMode={toggleRecruiterMode}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenShare={() => setShareOpen(true)}
      />

      {recruiterMode && (
        <div className="no-print border-b border-[#00E5FF]/30 bg-[#0B101B] pt-16">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-[#00E5FF]">
              <Briefcase className="h-4 w-4" />
              <span className="font-semibold">
                Recruiter Mode Active — Fast-scan layout, 3D &amp; ROKI minimized.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#151B28] px-3 py-1.5 font-medium text-white hover:border-[#00E5FF]/50"
              >
                <Printer className="h-3.5 w-3.5 text-[#00E5FF]" />
                Print Page
              </button>
              <button
                type="button"
                onClick={toggleRecruiterMode}
                className="rounded-lg bg-white/10 px-3 py-1.5 font-medium text-slate-200 hover:bg-white/20"
              >
                Exit Recruiter Mode
              </button>
            </div>
          </div>
        </div>
      )}

      <main id="main-content">
        <HeroSection recruiterMode={recruiterMode} onOpenShare={() => setShareOpen(true)} />
        <AboutSection />
        <ExperienceSection recruiterMode={recruiterMode} />
        <SkillsSection recruiterMode={recruiterMode} />
        <ProjectsSection />
        {!recruiterMode && <AnnotationLabSection />}
        <EducationAndAchievementsSection />
        <ResearchAndGithubSection />
        <ContactAndFooter onOpenShare={() => setShareOpen(true)} />
      </main>

      <RokiCompanion recruiterMode={recruiterMode} />
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}
