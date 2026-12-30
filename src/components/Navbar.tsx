"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, FileText, Menu, Search, Share2, X } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";
import { ThemeToggle } from "./ThemeToggle";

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
  onOpenSearch: () => void;
  onOpenShare: () => void;
}

export function Navbar({ onOpenSearch, onOpenShare }: NavbarProps) {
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
      <header className="no-print fixed top-2 right-0 left-0 z-50 px-3 sm:top-3 sm:px-6">
        <div className="liquid-glass-strong mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:px-5">
          <a
            href="#home"
            className="font-display flex items-center gap-2 text-sm font-bold tracking-[0.18em] transition-colors hover:text-[#00DDF5] sm:text-base"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#00DDF5] shadow-[0_0_12px_#00DDF5]" />
            <span>{SITE_CONFIG.brand}</span>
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
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#00DDF5]/15 text-[#00DDF5] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              href="/resume"
              className="rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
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
              className="liquid-pill flex h-9 items-center gap-2 rounded-full px-3 text-xs transition hover:border-[#00DDF5]/40"
            >
              <Search className="h-3.5 w-3.5 text-[#00DDF5]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] opacity-80 md:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenShare}
              aria-label="Share Portfolio and QR Code"
              className="liquid-pill hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition hover:border-[#00DDF5]/40 sm:flex"
            >
              <Share2 className="h-3.5 w-3.5 text-[#A566FF]" />
              <span className="hidden md:inline">Share</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="liquid-pill flex h-9 w-9 items-center justify-center rounded-full xl:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="liquid-glass-strong mx-auto mt-2 max-w-7xl rounded-2xl p-4 xl:hidden"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#00DDF5]/15 text-[#00DDF5]"
                        : "bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <Link
                href="/resume"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                <FileText className="h-4 w-4 text-[#00DDF5]" />
                Resume
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenShare();
                }}
                className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                <Share2 className="h-4 w-4 text-[#A566FF]" />
                Share &amp; QR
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
          className="liquid-pill no-print fixed bottom-6 left-5 z-40 hidden h-11 w-11 items-center justify-center rounded-full text-[#00DDF5] transition hover:scale-105 sm:flex"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}
