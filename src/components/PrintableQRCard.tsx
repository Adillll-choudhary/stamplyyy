"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, ExternalLink, QrCode } from "lucide-react";
import { getPublicCheckinDisplay, getPublicCheckinUrl } from "@/lib/cafe-meta";
import type { Cafe } from "@/lib/types";
import { getContrastText } from "@/lib/validation";

interface PrintableQRCardProps {
  cafe: Omit<Cafe, "admin_passcode">;
  className?: string;
}

function getHeaderGradient(slug: string, brandColor: string): string {
  if (slug === "brew") {
    return "linear-gradient(145deg, #7F1D1D 0%, #D92D20 62%, #F87171 100%)";
  }
  if (slug === "verdant") {
    return "linear-gradient(145deg, #064E3B 0%, #0F766E 62%, #34D399 100%)";
  }
  if (slug === "cinnacin") {
    return "linear-gradient(145deg, #0B1E5B 0%, #2F6BFF 65%, #6CA2FF 100%)";
  }
  return `linear-gradient(145deg, #0B1E5B 0%, ${brandColor} 70%, #6CA2FF 100%)`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function PrintableQRCard({ cafe, className = "" }: PrintableQRCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);

  const publicUrl = getPublicCheckinUrl(cafe.slug);
  const displayUrl = getPublicCheckinDisplay(cafe.slug);

  useEffect(() => {
    QRCode.toDataURL(publicUrl, {
      width: 600,
      margin: 2,
      color: { dark: "#0B0F17", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [publicUrl]);

  async function handleDownloadPrintablePNG() {
    setDownloading(true);
    try {
      const qrCanvas = document.createElement("canvas");
      await QRCode.toCanvas(qrCanvas, publicUrl, {
        width: 560,
        margin: 2,
        color: { dark: "#0B0F17", light: "#FFFFFF" },
        errorCorrectionLevel: "H",
      });

      const W = 1200;
      const H = 1680;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = cafe.surface_color || "#EFECE6";
      ctx.fillRect(0, 0, W, H);

      drawRoundedRect(ctx, 72, 72, W - 144, 420, 64);
      ctx.fillStyle = cafe.brand_color;
      ctx.fill();

      ctx.fillStyle = getContrastText(cafe.brand_color);
      ctx.textAlign = "center";

      ctx.font = "600 32px system-ui, -apple-system, sans-serif";
      ctx.fillText("SCAN FOR INSTANT REWARDS", W / 2, 170);

      ctx.font = "bold 124px system-ui, -apple-system, sans-serif";
      ctx.fillText(cafe.name, W / 2, 312);

      ctx.font = "600 42px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        `${cafe.welcome_discount_pct}% OFF TODAY  ·  ${cafe.birthday_discount_pct}% BIRTHDAY GIFT`,
        W / 2,
        406
      );

      drawRoundedRect(ctx, 240, 560, 720, 720, 56);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "rgba(15,23,42,0.08)";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.drawImage(qrCanvas, 320, 640, 560, 560);

      ctx.fillStyle = "#0B0F17";
      ctx.font = "bold 54px system-ui, -apple-system, sans-serif";
      ctx.fillText("Point your camera here", W / 2, 1390);

      ctx.fillStyle = "#475569";
      ctx.font = "500 34px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        "Check in in 10 seconds to unlock your WhatsApp coupon pass.",
        W / 2,
        1462
      );

      ctx.fillStyle = cafe.brand_color;
      ctx.font = "600 30px monospace";
      ctx.fillText(displayUrl, W / 2, 1552);

      ctx.fillStyle = "#64748B";
      ctx.font = "500 24px system-ui, -apple-system, sans-serif";
      ctx.fillText("Powered by Stamply · Built by Coldune Studio", W / 2, 1620);

      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${cafe.slug}-table-qr-card.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div
      className={`rounded-[32px] overflow-hidden border border-white/75 shadow-[0_24px_60px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] bg-white/60 backdrop-blur-2xl flex flex-col h-full ${className}`}
    >
      {/* Spotlight-Style Rich Tenant Gradient Header */}
      <div
        className="relative px-6 pt-6 pb-12 overflow-hidden"
        style={{ background: getHeaderGradient(cafe.slug, cafe.brand_color) }}
      >
        {/* Subtle watermarked hero photo texture */}
        {cafe.hero_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cafe.hero_image_url}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-8 -bottom-10 w-44 h-44 object-cover rounded-full opacity-25 blur-[0.5px]"
          />
        )}

        <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
            <QrCode className="w-3.5 h-3.5" />
            Printable Table QR
          </div>
          <a
            href={`/c/${cafe.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white/85 hover:bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0B0F17] shadow-sm transition-colors"
          >
            Preview
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="relative z-10 flex items-center gap-3.5">
          {cafe.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cafe.slug === "cinnacin" ? "/images/cinnacin-logo-cream.svg" : cafe.logo_url}
              alt={`${cafe.name} logo`}
              className="w-12 h-12 rounded-2xl object-cover shadow-md border border-white/40 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center font-display text-xl font-bold text-white shrink-0">
              {cafe.name.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="text-white min-w-0">
            <h3 className="font-display text-[26px] font-semibold tracking-[-0.025em] leading-none truncate">
              {cafe.name}
            </h3>
            <p className="text-[12.5px] text-white/85 mt-1">
              {cafe.welcome_discount_pct}% off today · {cafe.birthday_discount_pct}% birthday gift
            </p>
          </div>

          {cafe.hero_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cafe.hero_image_url}
              alt={`${cafe.name} preview`}
              className="hidden sm:block ml-auto w-14 h-14 rounded-2xl object-cover border-2 border-white/60 shadow-md shrink-0"
            />
          )}
        </div>
      </div>

      {/* Overlapping Floating Frosted White QR Sheet */}
      <div className="relative z-10 -mt-7 rounded-t-[28px] bg-white/90 backdrop-blur-2xl border-t border-white/95 p-6 flex-1 flex flex-col items-center text-center">
        <div className="rounded-[24px] bg-white p-4 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.16)] border border-slate-100">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR code for ${cafe.name}`}
              className="w-44 h-44 object-contain"
            />
          ) : (
            <div className="w-44 h-44 rounded-xl bg-slate-100 animate-pulse" />
          )}
        </div>

        <p className="mt-4 text-[14px] font-semibold text-[#0B0F17] tracking-tight">
          Point camera to check in
        </p>
        <p className="mt-0.5 text-[12px] font-mono text-slate-600 truncate max-w-full">
          {displayUrl}
        </p>

        <button
          type="button"
          onClick={handleDownloadPrintablePNG}
          disabled={downloading || !qrDataUrl}
          className="mt-auto pt-0 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0F17] text-white hover:bg-neutral-800 py-3.5 px-5 text-[13.5px] font-semibold shadow-[0_14px_30px_rgba(11,15,23,0.22)] transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
          style={{ marginTop: "auto" }}
        >
          <Download className="w-4 h-4" />
          {downloading ? "Rendering High-Res PNG..." : "Download Printable Table QR PNG"}
        </button>
      </div>
    </div>
  );
}
