"use client";

import React, { useEffect, useState } from "react";
import { NAV_ITEMS } from "./Navbar";

export function ScrollJourneyIndicator() {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setProgress(pct);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveId(item.id);
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <>
      {/* Mobile Compact Top Progress Bar */}
      <div
        aria-hidden="true"
        className="no-print fixed top-0 right-0 left-0 z-[60] h-[2px] bg-transparent xl:hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#00E5FF] to-[#8B5CF6] transition-[width] duration-150"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Desktop Slim Vertical Journey Indicator */}
      <aside
        aria-label="Scroll journey navigation"
        className="no-print fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
      >
        <div className="liquid-pill flex flex-col items-center gap-2 rounded-full px-2 py-3">
          <div className="relative h-24 w-[3px] overflow-hidden rounded-full bg-white/10">
            <div
              className="w-full rounded-full bg-gradient-to-b from-[#00E5FF] to-[#8B5CF6]"
              style={{ height: `${Math.max(8, progress * 100)}%` }}
            />
          </div>

          <div className="flex flex-col items-center gap-1.5 pt-1">
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  title={item.label}
                  aria-label={`Jump to ${item.label}`}
                  className={`group relative flex h-3 w-3 items-center justify-center rounded-full transition-all ${
                    active
                      ? "scale-125 bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]"
                      : "bg-slate-400/40 hover:bg-[#00E5FF]/70"
                  }`}
                >
                  <span className="pointer-events-none absolute right-6 rounded-md bg-[#0B101B] px-2 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-md transition group-hover:opacity-100 whitespace-nowrap">
                    {item.label}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
