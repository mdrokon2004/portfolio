"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Briefcase,
  FileText,
  Menu,
  Search,
  Share2,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "ai-lab", label: "AI Lab", href: "#ai-lab" },
  { id: "education", label: "Education", href: "#education" },
  { id: "contact", label: "Contact", href: "#contact" },
];

interface NavbarProps {
  recruiterMode: boolean;
  onToggleRecruiterMode: () => void;
  onOpenSearch: () => void;
  onOpenShare: () => void;
}

export function Navbar({
  recruiterMode,
  onToggleRecruiterMode,
  onOpenSearch,
  onOpenShare,
}: NavbarProps) {
  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 520);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(id);
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header className="no-print fixed top-0 right-0 left-0 z-50 border-b border-white/10 bg-[#07090F]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#home"
            className="font-display flex items-center gap-2 text-base font-bold tracking-[0.18em] text-[#F1F5F9] transition-colors hover:text-[#00E5FF] sm:text-lg"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
            {SITE_CONFIG.brand}
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              href="/resume"
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Resume
            </Link>
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search portfolio (Ctrl+K)"
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#151B28]/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-[#00E5FF]/40 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 md:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              aria-label="Share Portfolio and QR Code"
              className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#151B28]/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#00E5FF]/40 hover:text-[#00E5FF] sm:flex"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Share</span>
            </button>

            <button
              type="button"
              onClick={onToggleRecruiterMode}
              aria-pressed={recruiterMode}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                recruiterMode
                  ? "border-[#00E5FF] bg-[#00E5FF] text-[#07090F]"
                  : "border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#E2E8F0] hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/25"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {recruiterMode ? "Recruiter: ON" : "Recruiter Mode"}
              </span>
              <span className="sm:hidden">{recruiterMode ? "Recruiter" : "Brief"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#151B28]/80 text-slate-200 transition hover:border-[#00E5FF]/40 xl:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-white/10 bg-[#07090F]/95 px-4 py-4 backdrop-blur-xl xl:hidden"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                        : "bg-[#151B28]/60 text-slate-200 hover:bg-[#151B28]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <Link
                href="/resume"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-[#151B28]/60 px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#151B28]"
              >
                <FileText className="h-4 w-4 text-[#00E5FF]" />
                Resume
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenShare();
                }}
                className="flex items-center gap-2 rounded-lg bg-[#151B28]/60 px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-[#151B28]"
              >
                <Share2 className="h-4 w-4 text-[#8B5CF6]" />
                Share & QR
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Back to top button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="no-print fixed bottom-6 left-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#151B28]/90 text-[#00E5FF] shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-[#00E5FF]/50"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}
