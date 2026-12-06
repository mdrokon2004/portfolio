"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  FileText,
  FolderKanban,
  GraduationCap,
  Mail,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  ACTIVITIES,
  CERTIFICATES,
  EDUCATION,
  EXPERIENCE,
  PERSONAL_INFO,
  PROJECTS,
  RESEARCH_INTERESTS,
  SKILL_CATEGORIES,
} from "@/data/portfolio";

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  href: string;
  keywords: string;
  icon: "experience" | "skill" | "project" | "education" | "achievement" | "research" | "resume" | "contact";
}

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: SearchItem[] = useMemo(() => {
    const list: SearchItem[] = [];

    EXPERIENCE.forEach((exp) => {
      list.push({
        id: `exp-${exp.id}`,
        title: exp.company,
        subtitle: `${exp.role} · ${exp.type} (${exp.duration})`,
        category: "Experience",
        href: "#experience",
        keywords: `${exp.company} ${exp.role} ${exp.focus}`,
        icon: "experience",
      });
    });

    PROJECTS.forEach((proj) => {
      list.push({
        id: `proj-${proj.id}`,
        title: proj.title,
        subtitle: `${proj.category} · ${proj.technologies.join(", ")}`,
        category: "Projects",
        href: "#projects",
        keywords: `${proj.title} ${proj.overview} ${proj.technologies.join(" ")}`,
        icon: "project",
      });
    });

    SKILL_CATEGORIES.forEach((cat) => {
      list.push({
        id: `skill-${cat.id}`,
        title: cat.title,
        subtitle: cat.skills.join(", "),
        category: "Skills",
        href: "#skills",
        keywords: `${cat.title} ${cat.skills.join(" ")}`,
        icon: "skill",
      });
    });

    EDUCATION.forEach((ed) => {
      list.push({
        id: `edu-${ed.id}`,
        title: ed.institution,
        subtitle: `${ed.degree} · ${ed.statusOrYear}`,
        category: "Education",
        href: "#education",
        keywords: `${ed.institution} ${ed.degree} ${ed.field}`,
        icon: "education",
      });
    });

    ACTIVITIES.forEach((act) => {
      list.push({
        id: `act-${act.id}`,
        title: act.title,
        subtitle: `${act.organizer} · ${act.year}`,
        category: "Activities",
        href: "#achievements",
        keywords: `${act.title} ${act.organizer} ${act.category}`,
        icon: "achievement",
      });
    });

    CERTIFICATES.forEach((cert) => {
      list.push({
        id: `cert-${cert.id}`,
        title: cert.title,
        subtitle: cert.subtitle,
        category: "Certificates",
        href: "#achievements",
        keywords: `${cert.title} ${cert.event} ${cert.issuer}`,
        icon: "achievement",
      });
    });

    RESEARCH_INTERESTS.forEach((res) => {
      list.push({
        id: `res-${res.id}`,
        title: res.title,
        subtitle: res.focusAreas.join(", "),
        category: "Research Vision",
        href: "#research",
        keywords: `${res.title} ${res.summary} ${res.focusAreas.join(" ")}`,
        icon: "research",
      });
    });

    list.push(
      {
        id: "ai-lab-item",
        title: "Interactive AI Annotation Lab",
        subtitle: "Draw bounding boxes, label objects, export JSON locally",
        category: "Interactive Lab",
        href: "#ai-lab",
        keywords: "ai lab annotation bounding box json demo",
        icon: "skill",
      },
      {
        id: "resume-page",
        title: "Public Resume & ATS PDF",
        subtitle: "View print-friendly resume or download PDF",
        category: "Resume",
        href: "/resume",
        keywords: "resume cv pdf download print",
        icon: "resume",
      },
      {
        id: "contact-item",
        title: "Contact & Social Links",
        subtitle: `${PERSONAL_INFO.email} · GitHub · LinkedIn`,
        category: "Contact",
        href: "#contact",
        keywords: `contact email github linkedin ${PERSONAL_INFO.email}`,
        icon: "contact",
      }
    );

    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const navigateTo = (href: string) => {
    onClose();
    if (href.startsWith("#")) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.href = href;
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        navigateTo(filtered[selectedIndex].href);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!open) return null;

  const renderIcon = (icon: SearchItem["icon"]) => {
    switch (icon) {
      case "experience":
        return <Briefcase className="h-4 w-4 text-[#00E5FF]" />;
      case "project":
        return <FolderKanban className="h-4 w-4 text-[#8B5CF6]" />;
      case "skill":
        return <Code2 className="h-4 w-4 text-[#00E5FF]" />;
      case "education":
        return <GraduationCap className="h-4 w-4 text-[#8B5CF6]" />;
      case "achievement":
        return <Award className="h-4 w-4 text-[#00E5FF]" />;
      case "research":
        return <Sparkles className="h-4 w-4 text-[#8B5CF6]" />;
      case "resume":
        return <FileText className="h-4 w-4 text-[#00E5FF]" />;
      case "contact":
        return <Mail className="h-4 w-4 text-[#00E5FF]" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Portfolio"
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-5 w-5 text-[#00E5FF]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills, projects, companies, education, resume..."
            aria-label="Search portfolio sections"
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-400">
              No matching portfolio entries found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-1">
              {filtered.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => navigateTo(item.href)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                        isSelected
                          ? "bg-[#00E5FF]/15 text-white"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#151B28]">
                          {renderIcon(item.icon)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-white">
                            {item.title}
                          </div>
                          <div className="truncate text-xs text-slate-400">{item.subtitle}</div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/10 bg-[#151B28] px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                        {item.category}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[11px] text-slate-400">
          <span>Use ↑↓ arrows to navigate, Enter to jump</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
