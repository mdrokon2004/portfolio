"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Compass, FolderGit2, Github } from "lucide-react";
import {
  PERSONAL_INFO,
  RESEARCH_INTERESTS,
  SITE_CONFIG,
} from "@/data/portfolio";

interface GithubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  updated_at: string;
  archived: boolean;
}

// Older copies of this site and the profile page itself are not projects.
const HIDDEN_REPOS = ["rokon-portfolio", "Rokon-sPortfolio", SITE_CONFIG.githubUsername];

export function ResearchAndGithubSection() {
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [githubStatus, setGithubStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let active = true;
    const cacheKey = `gh_repos_${SITE_CONFIG.githubUsername}`;

    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as GithubRepo[];
        setRepos(parsed);
        setGithubStatus("ready");
        return;
      }
    } catch {
      // Ignore storage errors
    }

    fetch(
      `https://api.github.com/users/${SITE_CONFIG.githubUsername}/repos?sort=updated&per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } }
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((all: GithubRepo[]) => {
        if (!active) return;
        const data = Array.isArray(all)
          ? all.filter((r) => !r.archived && !HIDDEN_REPOS.includes(r.name)).slice(0, 4)
          : [];
        if (data.length > 0) {
          setRepos(data);
          setGithubStatus("ready");
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(data));
          } catch {
            // Ignore storage errors
          }
        } else {
          setGithubStatus("fallback");
        }
      })
      .catch(() => {
        if (active) setGithubStatus("fallback");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Research & Future Vision */}
      <section id="research" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00DDF5] uppercase">
              08 · Research &amp; Future Vision
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Learning Goals &amp; Research Interests
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Topics I am curious about and want to study further.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH_INTERESTS.map((item) => (
              <div key={item.id} className="glass-panel rounded-2xl p-6">
                <div className="flex items-center gap-2 text-[#A566FF]">
                  <Compass className="h-4 w-4" />
                  <span className="text-[11px] font-semibold tracking-wider uppercase">
                    Interest Area
                  </span>
                </div>
                <h3 className="font-display mt-2.5 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.summary}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-md border border-white/10 bg-[#080D14]/75 px-2.5 py-1 text-[11px] text-slate-300"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* GitHub Activity Integration */}
      <section id="github" className="relative py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#080D14]">
                  <Github className="h-5 w-5 text-[#00DDF5]" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    GitHub Activity · @{SITE_CONFIG.githubUsername}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Public repositories fetched directly via the official GitHub API.
                  </p>
                </div>
              </div>

              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#00DDF5]/50 hover:text-[#00DDF5]"
              >
                Open GitHub Profile
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {githubStatus === "loading" && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-24 animate-pulse rounded-2xl border border-white/10 bg-[#080D14]/60"
                  />
                ))}
              </div>
            )}

            {githubStatus === "ready" && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {repos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#080D14]/70 p-4 transition hover:border-[#00DDF5]/40"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                          <FolderGit2 className="h-4 w-4 text-[#00DDF5]" />
                          {repo.name}
                        </span>
                        {repo.language && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                            {repo.language}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                        {repo.description || "Public repository on GitHub."}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}

            {githubStatus === "fallback" && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#080D14]/70 p-5 text-xs text-slate-300">
                Live GitHub repository data is currently unavailable (offline, rate-limited, or no
                public repositories returned). Visit{" "}
                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00DDF5] underline"
                >
                  github.com/{SITE_CONFIG.githubUsername}
                </a>{" "}
                directly to view public activity.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
