"use client";

import Link from "next/link";
import { ArrowUpRight, QrCode, ShieldCheck } from "lucide-react";
import { Barcode } from "./Barcode";
import { CinnacinLogoMark } from "./CinnacinLogo";
import type { Cafe } from "@/lib/types";

interface CardProps {
  cafe: Omit<Cafe, "admin_passcode">;
  variant?: "primary" | "secondary";
}

/**
 * Editorial bakery card directly inspired by the Cinnacin cobalt & cream design.
 */
export function BakeryShowcaseCard({
  cafe,
  variant = "primary",
}: CardProps) {
  const isBlueCard = variant === "secondary";
  const cardBg = isBlueCard ? cafe.brand_color : cafe.surface_color;
  const frameBg = isBlueCard ? cafe.surface_color : cafe.brand_color;
  const textColor = isBlueCard ? "#FFFFFF" : "#141414";
  const mutedColor = isBlueCard ? "rgba(255,255,255,0.72)" : "rgba(20,20,20,0.52)";
  const imageSrc = isBlueCard
    ? cafe.secondary_image_url || cafe.hero_image_url || "/images/cinnacin-knot.jpg"
    : cafe.hero_image_url || "/images/cinnacin-pastry.jpg";

  const headline = isBlueCard ? "KNOT YOUR AVERAGE." : cafe.tagline;
  const styleVal = isBlueCard ? "Artisan Rustic" : cafe.style_label;
  const nameVal = isBlueCard ? "Knot Bliss" : cafe.featured_item;
  const typeVal = isBlueCard ? "Spiced Knot Bread" : cafe.featured_type;
  const barcodeVal = isBlueCard ? "080819822797" : "40181700982";

  return (
    <Link
      href={`/c/${cafe.slug}`}
      className="group relative flex flex-col w-full max-w-[320px] rounded-[30px] p-4 pb-5 collectible-card transition-all duration-300 hover:-translate-y-1.5"
      style={{ backgroundColor: cardBg, color: textColor }}
    >
      {/* Arched Photo Window with overlapping handwritten wordmark */}
      <div
        className="relative w-full aspect-[1/0.92] rounded-[24px] overflow-hidden"
        style={{ backgroundColor: frameBg }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={nameVal}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {/* Subtle bottom tint blend so photo melts naturally */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20"
          style={{
            background: isBlueCard
              ? `linear-gradient(to bottom, ${frameBg}80, transparent)`
              : `linear-gradient(to bottom, ${frameBg}55, transparent)`,
          }}
        />
        <span
          className="pointer-events-none absolute inset-x-0 top-3 text-center font-script text-[46px] font-semibold leading-none tracking-tight select-none drop-shadow-[0_2px_10px_rgba(255,255,255,0.18)]"
          style={{ color: "#141414" }}
        >
          {cafe.name}
        </span>
        {cafe.slug === "cinnacin" ? (
          <span className="absolute top-3 left-3 shadow-soft rounded-[14px]">
            <CinnacinLogoMark
              size={38}
              variant={isBlueCard ? "cobalt" : "cream"}
            />
          </span>
        ) : cafe.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cafe.logo_url}
            alt={`${cafe.name} logo`}
            className="absolute top-3 left-3 w-9 h-9 rounded-xl object-cover bg-white/95 p-0.5 shadow-soft"
          />
        ) : null}
      </div>

      {/* Editorial Copy & Spec Grid */}
      <div className="mt-4 flex items-start justify-between gap-2 px-1">
        <p className="font-display text-[21px] font-semibold uppercase leading-[0.94] tracking-[-0.01em] max-w-[56%]">
          {headline}
        </p>
        <div className="text-right leading-tight">
          <span
            className="text-[9px] font-semibold uppercase tracking-[0.14em] mr-1"
            style={{ color: mutedColor }}
          >
            Style
          </span>
          <span className="text-[13px] font-semibold">{styleVal}</span>
        </div>
      </div>

      <div className="mt-3 px-1 flex items-baseline gap-1.5">
        <span
          className="text-[9px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: mutedColor }}
        >
          Name
        </span>
        <span className="text-[17px] font-semibold tracking-tight leading-none">
          {nameVal}
        </span>
      </div>

      <div className="mt-3.5 px-1 flex items-end justify-between gap-3">
        <div
          className={
            isBlueCard
              ? "w-[52%] rounded-lg bg-white/95 px-2 py-1.5"
              : "w-[48%]"
          }
        >
          <Barcode value={barcodeVal} color="#141414" height={isBlueCard ? 30 : 34} />
        </div>
        <div className="text-right leading-[1.08]">
          <span
            className="text-[9px] font-semibold uppercase tracking-[0.14em] block mb-0.5"
            style={{ color: mutedColor }}
          >
            Type
          </span>
          <span className="text-[13px] font-semibold">{typeVal}</span>
        </div>
      </div>

      {/* Hover action pill */}
      <span
        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-semibold tracking-wide uppercase transition-opacity"
        style={{
          backgroundColor: isBlueCard ? "rgba(255,255,255,0.16)" : "rgba(20,20,20,0.06)",
          color: textColor,
        }}
      >
        <QrCode className="w-3.5 h-3.5" />
        Open Check-in Card
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}

/**
 * Clean minimalist espresso mobile-card inspired by the BREW reference.
 */
export function EspressoShowcaseCard({ cafe }: CardProps) {
  return (
    <Link
      href={`/c/${cafe.slug}`}
      className="group relative flex flex-col w-full max-w-[320px] rounded-[30px] p-5 collectible-card transition-all duration-300 hover:-translate-y-1.5 border border-black/[0.04]"
      style={{ backgroundColor: cafe.surface_color || "#F7F5F2", color: "#141414" }}
    >
      {/* Top minimal app bar */}
      <div className="flex items-center justify-between">
        <span
          className="font-display text-[22px] font-bold tracking-[0.06em] uppercase"
          style={{ color: cafe.brand_color }}
        >
          {cafe.name}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-neutral-600 shadow-sm">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: cafe.brand_color }}
          />
          {cafe.welcome_discount_pct}% OFF
        </span>
      </div>

      {/* Headline */}
      <div className="mt-5 text-center">
        <p
          className="font-display text-[24px] font-bold uppercase leading-[0.98] tracking-[0.01em]"
          style={{ color: cafe.brand_color }}
        >
          {cafe.tagline}
        </p>
        <p className="mt-1.5 text-[12px] text-neutral-500">
          Scan table QR · instant single-use pass
        </p>
      </div>

      {/* Floating Coffee Cup */}
      <div className="mt-3 relative aspect-[1/0.86] w-full overflow-hidden rounded-[22px] bg-[#F7F5F2]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cafe.hero_image_url || "/images/brew-cup.jpg"}
          alt={cafe.featured_item}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Bold solid CTA button */}
      <div
        className="mt-4 flex items-center justify-between px-5 py-3.5 rounded-[14px] text-white text-[12px] font-bold tracking-[0.08em] uppercase transition-all group-hover:brightness-95"
        style={{ backgroundColor: cafe.brand_color }}
      >
        <span>Check in now</span>
        <span>· {cafe.welcome_discount_pct}% OFF</span>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500 px-1">
        <span>Birthday {cafe.birthday_discount_pct}% off</span>
        <span>Win-back {cafe.winback_days}d</span>
      </div>
    </Link>
  );
}

/**
 * Deep emerald wave hero card inspired by the botanical cold-brew reference.
 */
export function EmeraldShowcaseCard({ cafe }: CardProps) {
  return (
    <Link
      href={`/c/${cafe.slug}`}
      className="group relative flex flex-col w-full max-w-[320px] rounded-[30px] overflow-hidden collectible-card transition-all duration-300 hover:-translate-y-1.5 bg-white"
    >
      {/* Full-bleed Emerald Hero with organic wave */}
      <div
        className="relative pt-5 px-5 pb-10 text-white"
        style={{ backgroundColor: cafe.brand_color }}
      >
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center font-display text-xs font-bold">
              {cafe.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-semibold text-[14px] tracking-tight">{cafe.name}</span>
          </div>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wide">
            {cafe.birthday_discount_pct}% BDAY
          </span>
        </div>

        <div className="mt-3 relative aspect-[1/0.86] w-full overflow-hidden rounded-[22px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cafe.hero_image_url || "/images/verdant-drinks.jpg"}
            alt={cafe.featured_item}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Organic curved wave divider */}
        <svg
          viewBox="0 0 320 44"
          className="absolute bottom-0 left-0 w-full h-9 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0,26 C80,46 210,-6 320,22 L320,44 L0,44 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* Crisp White Body */}
      <div className="px-5 pt-2 pb-5 text-center bg-white flex flex-col flex-1 justify-between">
        <div>
          <h3 className="text-[20px] font-bold tracking-tight text-ink leading-snug">
            {cafe.tagline}
          </h3>
          <p className="mt-1 text-[12px] text-neutral-500">
            WhatsApp birthday & {cafe.winback_days}-day win-back perks
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-full bg-ink text-white py-3 px-6 text-[13px] font-semibold shadow-pill transition-transform group-hover:scale-[1.02]">
          <span>Get Started</span>
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
    </Link>
  );
}

export function CafeQuickLinks({ slug, brandColor }: { slug: string; brandColor: string }) {
  return (
    <div className="mt-3 flex items-center justify-center gap-2">
      <Link
        href={`/c/${slug}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-white px-3.5 py-1.5 text-[12px] font-medium text-ink shadow-soft transition-colors"
      >
        <QrCode className="w-3.5 h-3.5" style={{ color: brandColor }} />
        QR Check-in
      </Link>
      <Link
        href={`/admin/${slug}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-ink text-white hover:bg-neutral-800 px-3.5 py-1.5 text-[12px] font-medium shadow-soft transition-colors"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        Open Dashboard
      </Link>
    </div>
  );
}
