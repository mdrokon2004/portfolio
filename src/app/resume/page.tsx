import type { Metadata } from "next";
import {
  ACTIVITIES,
  EDUCATION,
  EXPERIENCE,
  PERSONAL_INFO,
  PROJECTS,
  SITE_CONFIG,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import { ResumePrintToolbar, ResumeQrBadge } from "@/components/ResumePrintToolbar";

export const metadata: Metadata = {
  title: `Resume | ${PERSONAL_INFO.fullName}`,
  description: `Public print-friendly resume of ${PERSONAL_INFO.fullName} — ${PERSONAL_INFO.title}.`,
};

export default function ResumePage() {
  const portfolioUrl = SITE_CONFIG.isProductionConfigured
    ? SITE_CONFIG.productionUrl
    : SITE_CONFIG.proposedUrl;

  return (
    <main className="min-h-screen bg-[#07090F] px-4 py-10 text-slate-900 sm:px-6 lg:px-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-4xl">
        <ResumePrintToolbar />

        <article className="rounded-3xl bg-white p-8 shadow-2xl sm:p-12 print:rounded-none print:p-0 print:shadow-none">
          {/* Header */}
          <header className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <img
                src={PERSONAL_INFO.photo}
                alt={`Portrait of ${PERSONAL_INFO.fullName}`}
                className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover object-top"
              />
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
                  {PERSONAL_INFO.fullName}
                </h1>
                <p className="mt-1 text-sm font-semibold text-sky-700">{PERSONAL_INFO.title}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span>{PERSONAL_INFO.location}</span>
                  <a href={`mailto:${PERSONAL_INFO.email}`} className="underline">
                    {PERSONAL_INFO.email}
                  </a>
                  <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className="underline">
                    github.com/{SITE_CONFIG.githubUsername}
                  </a>
                  <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="underline">
                    LinkedIn
                  </a>
                  <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    {portfolioUrl}
                    {!SITE_CONFIG.isProductionConfigured ? " (Proposed)" : ""}
                  </a>
                </div>
              </div>
            </div>
            <ResumeQrBadge />
          </header>

          {/* Summary */}
          <section className="mt-6">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Professional Summary
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{PERSONAL_INFO.intro}</p>
          </section>

          {/* Experience */}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Professional Experience
            </h2>
            <div className="mt-3 space-y-3">
              {EXPERIENCE.map((exp) => (
                <div key={exp.id} className="flex flex-col justify-between gap-1 sm:flex-row">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {exp.company} — <span className="font-semibold text-slate-700">{exp.role}</span>
                    </div>
                    <p className="text-xs text-slate-600">{exp.focus}</p>
                  </div>
                  <div className="shrink-0 text-xs font-medium text-slate-500">
                    {exp.type} · {exp.duration}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Education
            </h2>
            <div className="mt-3 space-y-2.5">
              {EDUCATION.map((ed) => (
                <div key={ed.id} className="flex flex-col justify-between gap-1 sm:flex-row">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{ed.institution}</div>
                    <div className="text-xs text-slate-700">
                      {ed.degree} ({ed.field}){ed.gpa ? ` · ${ed.gpa}` : ""}
                    </div>
                  </div>
                  <div className="shrink-0 text-xs font-medium text-slate-500">
                    {ed.statusOrYear}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Skills */}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Technical &amp; Professional Skills
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SKILL_CATEGORIES.map((cat) => (
                <div key={cat.id} className="text-xs text-slate-700">
                  <span className="font-bold text-slate-900">{cat.title}: </span>
                  <span>{cat.skills.join(", ")}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Projects
            </h2>
            <div className="mt-3 space-y-2.5">
              {PROJECTS.map((proj) => (
                <div key={proj.id}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{proj.title}</span>
                    <span className="text-xs text-slate-500">{proj.category}</span>
                  </div>
                  <p className="text-xs text-slate-700">{proj.overview}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Activities */}
          <section className="mt-6 border-t border-slate-200 pt-5">
            <h2 className="text-xs font-bold tracking-widest text-sky-700 uppercase">
              Activities &amp; Training
            </h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-700">
              {ACTIVITIES.map((act) => (
                <li key={act.id}>
                  <span className="font-semibold text-slate-900">{act.title}</span> —{" "}
                  {act.organizer} ({act.year})
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}
