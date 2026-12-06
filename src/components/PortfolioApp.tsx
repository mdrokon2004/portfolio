"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { SearchPalette } from "./SearchPalette";
import { ShareDialog } from "./ShareDialog";
import { LivingBackground } from "./LivingBackground";
import { InteractiveCursor } from "./InteractiveCursor";
import { ScrollJourneyIndicator } from "./ScrollJourneyIndicator";
import { CinematicLoader } from "./CinematicLoader";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [introReady, setIntroReady] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setIntroReady(true);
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

  return (
    <div className="bg-grid-dimension relative min-h-screen">
      <CinematicLoader onComplete={handleLoaderComplete} />
      <LivingBackground />
      <InteractiveCursor />
      <ScrollJourneyIndicator />

      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        onOpenShare={() => setShareOpen(true)}
      />

      <main id="main-content">
        <HeroSection introReady={introReady} onOpenShare={() => setShareOpen(true)} />
        <AboutSection />
        <ExperienceSection />
        <SkillsSection />
        <ProjectsSection />
        <AnnotationLabSection />
        <EducationAndAchievementsSection />
        <ResearchAndGithubSection />
        <ContactAndFooter onOpenShare={() => setShareOpen(true)} />
      </main>

      <RokiCompanion />
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}
