"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

export function ResumePrintToolbar() {
  return (
    <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#151B28]/80 px-4 py-3 backdrop-blur-md">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 hover:text-[#00E5FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Portfolio
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href="/resume/MD-Rokonuzzaman-Rokon-Resume.pdf"
          download="MD-Rokonuzzaman-Rokon-Resume.pdf"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-semibold text-[#07090F] transition hover:brightness-110"
        >
          <Download className="h-3.5 w-3.5" />
          Download ATS PDF
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#00E5FF]/50"
        >
          <Printer className="h-3.5 w-3.5 text-[#00E5FF]" />
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}

export function ResumeQrBadge() {
  const [qrUrl, setQrUrl] = useState("");
  const targetUrl = SITE_CONFIG.isProductionConfigured
    ? SITE_CONFIG.productionUrl
    : SITE_CONFIG.proposedUrl;

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 180,
      margin: 2,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    })
      .then(setQrUrl)
      .catch(() => {});
  }, [targetUrl]);

  if (!qrUrl) return null;

  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-2 text-center">
      <img src={qrUrl} alt={`QR code for ${targetUrl}`} className="h-20 w-20" />
      <span className="mt-1 text-[9px] font-medium text-slate-600">
        {SITE_CONFIG.isProductionConfigured ? "Live Portfolio" : "Proposed URL"}
      </span>
    </div>
  );
}
