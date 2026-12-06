"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  AlertCircle,
  Check,
  Copy,
  CreditCard,
  Download,
  Share2,
  UserPlus,
  X,
} from "lucide-react";
import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";
import { downloadPublicVCard } from "@/lib/vcard";

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ShareDialog({ open, onClose }: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrSvg, setQrSvg] = useState<string>("");
  const [cardBusy, setCardBusy] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const shareUrl = SITE_CONFIG.isProductionConfigured
    ? SITE_CONFIG.productionUrl
    : SITE_CONFIG.proposedUrl;

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) return;
    let active = true;

    QRCode.toDataURL(shareUrl, {
      width: 512,
      margin: 4,
      color: { dark: "#07090F", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    QRCode.toString(shareUrl, {
      type: "svg",
      margin: 4,
      color: { dark: "#07090F", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      active = false;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, shareUrl, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownloadPng = async () => {
    const hiResUrl = await QRCode.toDataURL(shareUrl, {
      width: 1024,
      margin: 4,
      color: { dark: "#07090F", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    });
    const a = document.createElement("a");
    a.href = hiResUrl;
    a.download = "ROKON-DEV-QR.png";
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ROKON-DEV-QR.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: `${PERSONAL_INFO.fullName} — ${SITE_CONFIG.brand}`,
        text: `${PERSONAL_INFO.fullName} (${PERSONAL_INFO.title})`,
        url: shareUrl,
      });
    } catch {
      // User cancelled share
    }
  };

  const handleDownloadBusinessCard = async () => {
    setCardBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1050;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Obsidian gradient background
      const grad = ctx.createLinearGradient(0, 0, 1050, 600);
      grad.addColorStop(0, "#07090F");
      grad.addColorStop(0.55, "#151B28");
      grad.addColorStop(1, "#0B101B");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1050, 600);

      // Subtle border
      ctx.strokeStyle = "rgba(0, 229, 255, 0.35)";
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 1010, 560);

      // Brand header
      ctx.fillStyle = "#00E5FF";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(SITE_CONFIG.brand, 56, 78);

      ctx.fillStyle = "#8B5CF6";
      ctx.font = "600 18px sans-serif";
      ctx.fillText(SITE_CONFIG.tagline, 56, 108);

      // Load photo
      const photo = new Image();
      photo.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        photo.onload = () => resolve();
        photo.onerror = () => resolve();
        photo.src = PERSONAL_INFO.photo;
      });

      if (photo.complete && photo.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(136, 250, 80, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(photo, 56, 170, 160, 160);
        ctx.restore();

        ctx.strokeStyle = "#00E5FF";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(136, 250, 82, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Name & Title
      ctx.fillStyle = "#F1F5F9";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(PERSONAL_INFO.fullName, 248, 226);

      ctx.fillStyle = "#CBD5E1";
      ctx.font = "20px sans-serif";
      ctx.fillText("Computer Science & Engineering Student", 248, 266);
      ctx.fillText("AI Data Annotator | Image Labeler", 248, 296);

      ctx.fillStyle = "#94A3B8";
      ctx.font = "18px sans-serif";
      ctx.fillText(PERSONAL_INFO.university, 248, 340);

      // Contact & URL footer
      ctx.fillStyle = "#94A3B8";
      ctx.font = "18px sans-serif";
      ctx.fillText(PERSONAL_INFO.email, 56, 468);
      ctx.fillText(PERSONAL_INFO.location, 56, 500);

      ctx.fillStyle = "#00E5FF";
      ctx.font = "600 20px sans-serif";
      ctx.fillText(shareUrl, 56, 540);

      // QR Code on right
      const qrCanvas = document.createElement("canvas");
      await QRCode.toCanvas(qrCanvas, shareUrl, {
        width: 240,
        margin: 3,
        color: { dark: "#07090F", light: "#FFFFFF" },
        errorCorrectionLevel: "H",
      });
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(746, 172, 256, 256);
      ctx.drawImage(qrCanvas, 754, 180, 240, 240);

      ctx.fillStyle = "#94A3B8";
      ctx.font = "15px sans-serif";
      ctx.fillText("Scan to view portfolio", 792, 456);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "ROKON-Digital-Business-Card.png";
      a.click();
    } finally {
      setCardBusy(false);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${PERSONAL_INFO.fullName} — ${PERSONAL_INFO.title}\n${shareUrl}`
  )}`;

  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Portfolio and QR Code"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="glass-panel-strong relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="font-display text-xs font-bold tracking-[0.2em] text-[#00E5FF]">
              {SITE_CONFIG.brand}
            </span>
            <h2 className="mt-1 text-xl font-bold text-white">{PERSONAL_INFO.fullName}</h2>
            <p className="text-xs text-slate-300">{PERSONAL_INFO.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!SITE_CONFIG.isProductionConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <strong>Production URL not yet configured.</strong> Previewing with proposed URL (
              <span className="font-mono">{SITE_CONFIG.proposedUrl}</span>). Once deployed, set{" "}
              <span className="font-mono">NEXT_PUBLIC_SITE_URL</span> to encode the confirmed live URL.
            </div>
          </div>
        )}

        {/* QR Code Preview */}
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-white/10 bg-[#0B101B] p-5">
          <div className="rounded-xl bg-white p-3 shadow-lg">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code for ${shareUrl}`}
                className="h-44 w-44 sm:h-48 sm:w-48"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-xs text-slate-500">
                Generating QR...
              </div>
            )}
          </div>
          <p className="mt-3 text-center font-mono text-xs text-[#00E5FF] break-all">
            {shareUrl}
          </p>
        </div>

        {/* Copy & Download Actions */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#151B28] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#00E5FF]/50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Copied Link
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#00E5FF]" />
                Copy Portfolio Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadBusinessCard}
            disabled={cardBusy}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/50 bg-[#8B5CF6]/20 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8B5CF6]/30 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4 text-[#C4B5FD]" />
            {cardBusy ? "Generating Card..." : "Digital Business Card"}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Download className="h-4 w-4 text-[#00E5FF]" />
            Download QR (PNG)
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Download className="h-4 w-4 text-[#8B5CF6]" />
            Download QR (SVG)
          </button>

          <button
            type="button"
            onClick={downloadPublicVCard}
            className="sm:col-span-2 flex items-center justify-center gap-2 rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-4 py-2.5 text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
          >
            <UserPlus className="h-4 w-4" />
            Save Contact (.vcf vCard)
          </button>
        </div>

        {/* Social / Native Share */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-4">
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center gap-1.5 rounded-lg bg-[#00E5FF] px-3.5 py-2 text-xs font-semibold text-[#07090F] transition hover:opacity-90"
            >
              <Share2 className="h-3.5 w-3.5" />
              Native Share
            </button>
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-white/10 bg-[#151B28] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
          >
            Share on WhatsApp
          </a>
          <a
            href={linkedInShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-white/10 bg-[#151B28] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:text-sky-300"
          >
            Share on LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
}
