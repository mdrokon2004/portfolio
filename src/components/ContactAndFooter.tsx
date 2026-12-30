"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Share2,
  UserPlus,
} from "lucide-react";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";
import { downloadPublicVCard } from "@/lib/vcard";

export function ContactAndFooter({ onOpenShare }: { onOpenShare: () => void }) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <>
      <section id="contact" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#00DDF5]/12 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#A566FF]/12 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span className="font-display text-xs font-semibold tracking-[0.22em] text-[#00DDF5] uppercase">
                  09 · Connect &amp; Resume
                </span>
                <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Let&apos;s Connect
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Open to university evaluation, software engineering internships, AI data
                  annotation opportunities, and professional networking.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D14]/80 px-3.5 py-2">
                    <Mail className="h-4 w-4 text-[#00DDF5]" />
                    <span className="font-mono text-xs sm:text-sm">{PERSONAL_INFO.email}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#141C28] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#00DDF5]/50"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#00DDF5]" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-[#A566FF]" />
                  <span>
                    {PERSONAL_INFO.location} · {PERSONAL_INFO.university}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(
                      "Portfolio Inquiry — ROKON.DEV"
                    )}`}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#00DDF5] px-5 py-3 text-sm font-semibold text-[#080D14] shadow-[0_0_24px_rgba(0,221,245,0.22)] transition hover:brightness-110"
                  >
                    <Mail className="h-4 w-4" />
                    Send Email
                  </a>

                  <button
                    type="button"
                    onClick={downloadPublicVCard}
                    className="liquid-pill flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:border-[#00DDF5]/50"
                  >
                    <UserPlus className="h-4 w-4 text-[#00DDF5]" />
                    Save Contact
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href="/resume/MD-Rokonuzzaman-Rokon-Resume.pdf"
                    download="MD-Rokonuzzaman-Rokon-Resume.pdf"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#141C28] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#00DDF5]/50"
                  >
                    <Download className="h-4 w-4 text-[#00DDF5]" />
                    Download Resume PDF
                  </a>

                  <Link
                    href="/resume"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#141C28] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#00DDF5]/50"
                  >
                    <FileText className="h-4 w-4 text-[#A566FF]" />
                    Print-Friendly Resume
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <a
                    href={PERSONAL_INFO.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#00DDF5]/40"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>

                  <a
                    href={PERSONAL_INFO.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-[#00DDF5]/40"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>

                  <button
                    type="button"
                    onClick={onOpenShare}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#A566FF]/40 bg-[#A566FF]/15 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A566FF]/25"
                  >
                    <Share2 className="h-4 w-4 text-[#C4B5FD]" />
                    Share &amp; QR
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="font-display font-semibold tracking-wider text-slate-300">
            {SITE_CONFIG.brand} — {SITE_CONFIG.concept}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>
              © {new Date().getFullYear()} {PERSONAL_INFO.fullName}.
            </span>
            <span className="opacity-40">·</span>
            <span>Last Updated: {SITE_CONFIG.lastUpdated}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
