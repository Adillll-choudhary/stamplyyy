"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Play,
  QrCode,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { CinnacinLogoMark } from "./CinnacinLogo";
import { PrintableQRCard } from "./PrintableQRCard";
import { SiteFooter } from "./SiteFooter";
import { getCafeProfile } from "@/lib/cafe-meta";
import type { Cafe, Customer } from "@/lib/types";

interface HomeShowcaseClientProps {
  mode: "supabase" | "demo";
  cinnacin: Omit<Cafe, "admin_passcode">;
  brew: Omit<Cafe, "admin_passcode">;
  verdant: Omit<Cafe, "admin_passcode">;
  leaderboardSample: Customer[];
}

type FilterKey = "All" | "Cinnacin" | "BREW" | "Verdant" | "Bakery" | "Coffee";

const FILTER_OPTIONS: FilterKey[] = [
  "All",
  "Cinnacin",
  "BREW",
  "Verdant",
  "Bakery",
  "Coffee",
];

function getSpotlightGradient(slug: string): string {
  if (slug === "brew") {
    return "linear-gradient(155deg, #B42318 0%, #D92D20 48%, #FB7185 100%)";
  }
  if (slug === "verdant") {
    return "linear-gradient(155deg, #065F46 0%, #0F766E 48%, #34D399 100%)";
  }
  return "linear-gradient(155deg, #1E40AF 0%, #2F6BFF 50%, #7CC4FF 100%)";
}

export function HomeShowcaseClient({
  cinnacin,
  brew,
  verdant,
}: HomeShowcaseClientProps) {
  const cafes = useMemo(() => [cinnacin, brew, verdant], [cinnacin, brew, verdant]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("All");
  const [spotlightSlug, setSpotlightSlug] = useState<string>(cinnacin.slug);
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);

  const spotlightCafe = cafes.find((c) => c.slug === spotlightSlug) || cinnacin;
  const spotlightProfile = getCafeProfile(spotlightCafe.slug);
  const cinnacinProfile = getCafeProfile(cinnacin.slug);

  const heroImageSrc = "/images/cinnacin-hero-wide.jpg";

  const catalogItems = useMemo(
    () => [
      {
        id: "cinnacin-laminaire",
        cafe: cinnacin,
        title: "Cinnacin Laminaire",
        perk: `${cinnacin.welcome_discount_pct}% off today · ${cinnacin.birthday_discount_pct}% birthday`,
        categories: ["All", "Cinnacin", "Bakery"] as FilterKey[],
        img: "/images/cinnacin-pastry.jpg",
        tintBg: "linear-gradient(160deg, #DCE8FF 0%, #EEF4FF 100%)",
      },
      {
        id: "cinnacin-knot",
        cafe: cinnacin,
        title: "Cinnacin Knot Bliss",
        perk: `${cinnacin.winback_discount_pct}% comeback · ${cinnacin.winback_days}d WhatsApp`,
        categories: ["All", "Cinnacin", "Bakery"] as FilterKey[],
        img: "/images/cinnacin-knot.jpg",
        tintBg: "linear-gradient(160deg, #F5EFE6 0%, #FAF7F2 100%)",
      },
      {
        id: "brew-espresso",
        cafe: brew,
        title: "BREW Roasters",
        perk: `${brew.welcome_discount_pct}% off today · ${brew.birthday_discount_pct}% birthday`,
        categories: ["All", "BREW", "Coffee"] as FilterKey[],
        img: "/images/brew-cup.jpg",
        tintBg: "linear-gradient(160deg, #FFE4E1 0%, #FFF4F2 100%)",
      },
      {
        id: "verdant-matcha",
        cafe: verdant,
        title: "Verdant Cold Bar",
        perk: `${verdant.welcome_discount_pct}% off today · ${verdant.birthday_discount_pct}% birthday`,
        categories: ["All", "Verdant", "Coffee"] as FilterKey[],
        img: "/images/verdant-drinks.jpg",
        tintBg: "linear-gradient(160deg, #DCF5EE 0%, #EEFAF6 100%)",
      },
    ],
    [cinnacin, brew, verdant]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      const catMatch = item.categories.includes(activeFilter);
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.cafe.name.toLowerCase().includes(q) ||
        item.perk.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [catalogItems, activeFilter, searchQuery]);

  return (
    <main className="min-h-screen w-full apple-mesh-bg flex flex-col pb-28 overflow-x-hidden">
      {/* Zone 0: Full-Width Floating Minimal Apple Glass Top Bar */}
      <header className="sticky top-0 z-30 pt-4 pb-2 w-full">
        <div className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 flex items-center justify-between gap-4">
          {/* Left Wordmark Pill */}
          <Link
            href="/"
            className="glass-pill rounded-full pl-2 pr-4 py-1.5 flex items-center gap-2.5 shrink-0 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/85"
          >
            <CinnacinLogoMark size={28} variant="cobalt" animated={false} />
            <span className="font-display text-[16px] font-semibold tracking-[-0.02em] text-[#0B0F17]">
              Stamply
            </span>
          </Link>

          {/* Center Frosted Search / Command Pill */}
          <div className="hidden md:flex items-center max-w-md w-full glass-pill rounded-full px-4 py-2 gap-2.5 bg-white/70">
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cafes, passes, or perks..."
              aria-label="Search loyalty passes"
              className="w-full bg-transparent text-[13.5px] text-[#0B0F17] placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-slate-400 hover:text-[#0B0F17]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Circular Admin / Tenant Avatar */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={`/admin/${cinnacin.slug}`}
              className="w-10 h-10 rounded-full glass-pill p-0.5 flex items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white"
              title="Open Cafe Dashboard"
              aria-label="Open Cafe Dashboard"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cinnacin-logo.svg"
                alt="Cafe Admin"
                className="w-full h-full rounded-full object-cover"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* ZONE 1: Full-Bleed Hero Showcase Card */}
      <section className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 pt-4 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full min-h-[540px] lg:min-h-[620px] xl:min-h-[680px] rounded-[32px] lg:rounded-[36px] overflow-hidden shadow-[0_28px_72px_-16px_rgba(15,23,42,0.26)] border border-white/60 flex flex-col justify-between bg-[#1D4ED8]"
        >
          {/* Full-Bleed High-Resolution Editorial Photography */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImageSrc}
            alt="Cinnacin golden laminated croissant in cobalt studio lighting"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.01]"
          />

          {/* Subtle Editorial Gradient Scrim (lets cobalt studio lighting shine!) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(11,15,23,0.46) 0%, rgba(11,15,23,0.12) 45%, transparent 72%), linear-gradient(to top, rgba(11,15,23,0.62) 0%, transparent 48%)",
            }}
          />

          {/* Top Bar inside Hero: Frosted Active Regulars Pill */}
          <div className="relative z-10 p-6 sm:p-9 flex items-start justify-between gap-4">
            <span className="glass-pill rounded-full px-4 py-2 text-[12px] font-semibold tracking-tight text-[#0B0F17] tabular-nums">
              {cinnacinProfile.totalCustomers.toLocaleString("en-IN")} active regulars
            </span>

            <Link
              href={`/c/${cinnacin.slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 glass-pill rounded-full px-4 py-2 text-[12px] font-semibold text-[#0B0F17] hover:bg-white transition-all duration-300"
            >
              Indiranagar, Bengaluru
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Bottom Content Overlay: Oversized Apple Display Headline + Glowing Concentric Play/Preview Ring */}
          <div className="relative z-10 p-6 sm:p-10 md:p-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h1 className="apple-hero-title font-display font-semibold text-white">
                Every scan.
                <br />
                Turns guests into regulars.
              </h1>
              <p className="mt-4 text-[16px] sm:text-[18px] text-white/85 font-normal max-w-lg leading-relaxed tracking-[-0.01em]">
                Branded QR check-ins, single-use barcode rewards, and automated WhatsApp offers—with zero app downloads.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/c/${cinnacin.slug}`}
                  className="inline-flex items-center gap-2.5 rounded-full bg-white text-[#0B0F17] hover:bg-white/90 px-6 py-3.5 text-[14px] font-semibold shadow-lg transition-all duration-300 ease-out hover:-translate-y-0.5"
                >
                  Try QR Check-In
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={`/admin/${cinnacin.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-xl border border-white/35 text-white hover:bg-white/30 px-6 py-3.5 text-[14px] font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5"
                >
                  Open Cafe Dashboard
                </Link>
              </div>
            </div>

            {/* Interactive Glowing Concentric Radial Play/Preview Ring */}
            <button
              type="button"
              onClick={() => setQrPreviewOpen(true)}
              aria-label="Preview live QR scan pass"
              className="group relative self-start md:self-end w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center shrink-0 focus:outline-none"
            >
              <span className="absolute inset-0 rounded-full border border-white/35 bg-white/10 backdrop-blur-md animate-pulse-ring" />
              <span className="absolute inset-2.5 rounded-full border border-white/50 bg-white/15 backdrop-blur-md transition-transform duration-500 group-hover:scale-110" />
              <span className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/85 backdrop-blur-xl border border-white shadow-[0_12px_32px_rgba(11,15,23,0.28)] flex items-center justify-center text-[#0B0F17] transition-transform duration-300 group-hover:scale-105">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* ZONE 2: Full-Width Sheet-Style Filter & Multi-Cafe Grid */}
      <section id="passes" className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 pb-14">
        <div className="glass-card w-full rounded-[32px] lg:rounded-[36px] p-6 sm:p-10 lg:p-12">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-600">
                Active Cafes
              </p>
              <h2 className="mt-1 text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-[#0B0F17]">
                Loyalty Passes
              </h2>
            </div>
            <span className="w-11 h-11 rounded-full glass-tile flex items-center justify-center text-[#0B0F17]">
              <LayoutGrid className="w-5 h-5" />
            </span>
          </div>

          {/* Single-Row Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-7">
            {FILTER_OPTIONS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`relative rounded-full px-5 py-2 text-[13px] font-semibold whitespace-nowrap transition-all duration-200 ${
                    active
                      ? "bg-[#0B0F17] text-white shadow-sm"
                      : "border border-[#0B0F17]/15 bg-white/40 text-[#0B0F17] hover:bg-white/75"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {/* Symmetrical 2×2 / 4-Column Studio Product Cards */}
          {filteredItems.length === 0 ? (
            <p className="py-12 text-center text-[15px] text-slate-600">
              No passes match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
              {filteredItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/c/${item.cafe.slug}`}
                  className="group glass-tile rounded-[28px] p-3.5 flex flex-col h-full transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-white/75 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)]"
                >
                  <div
                    className="relative w-full h-64 xl:h-72 rounded-[22px] overflow-hidden"
                    style={{ background: item.tintBg }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="px-1.5 pt-4 pb-1.5 flex items-start justify-between gap-2 mt-auto">
                    <div className="min-w-0">
                      <p className="font-semibold text-[15.5px] tracking-[-0.015em] text-[#0B0F17] truncate">
                        {item.title}
                      </p>
                      <p className="text-[12.5px] text-slate-600 mt-0.5 truncate">
                        {item.perk}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0B0F17]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ZONE 3: Full-Width Spotlight Product / Theme Detail Card */}
      <section className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 pb-14">
        <div className="w-full rounded-[32px] lg:rounded-[36px] overflow-hidden shadow-[0_28px_72px_-18px_rgba(15,23,42,0.18)] border border-white/70 bg-white/40 backdrop-blur-2xl">
          {/* Top Gradient Image Stage */}
          <div
            className="relative px-6 pt-12 pb-16 sm:px-12 lg:py-16 flex flex-col items-center justify-center transition-all duration-500"
            style={{ background: getSpotlightGradient(spotlightCafe.slug) }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={spotlightCafe.slug}
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-[640px] lg:max-w-[720px] aspect-[16/10] rounded-[30px] overflow-hidden shadow-[0_32px_64px_-16px_rgba(11,15,23,0.45)] border border-white/40"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={spotlightCafe.hero_image_url || "/images/cinnacin-pastry.jpg"}
                  alt={spotlightCafe.name}
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>

            {/* Circular Ring Theme Swatch Row */}
            <div className="mt-7 flex items-center gap-3.5 glass-pill rounded-full px-4 py-2 bg-white/80">
              {cafes.map((cafe) => {
                const selected = cafe.slug === spotlightSlug;
                return (
                  <button
                    key={cafe.slug}
                    type="button"
                    onClick={() => setSpotlightSlug(cafe.slug)}
                    aria-label={`Preview ${cafe.name} theme`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                      selected
                        ? "ring-2 ring-[#0B0F17] ring-offset-2 scale-110"
                        : "hover:scale-105 opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: cafe.brand_color }}
                    title={cafe.name}
                  />
                );
              })}
              <span className="pl-1 text-[12px] font-semibold text-[#0B0F17] tracking-tight">
                {spotlightCafe.name}
              </span>
            </div>
          </div>

          {/* Overlapping Bottom Frosted Detail Sheet */}
          <div className="relative z-10 -mt-8 rounded-t-[32px] bg-white/80 backdrop-blur-2xl border-t border-white/90 px-7 py-9 sm:px-12 lg:px-14 sm:py-11 flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-600">
                {spotlightProfile.neighborhood}
              </p>
              <h3 className="mt-1.5 text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#0B0F17]">
                {spotlightCafe.name}
              </h3>
              <p className="mt-3 text-[16px] text-slate-600 leading-relaxed">
                Automated birthday perks and 30-day WhatsApp win-backs—zero app downloads.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-6 shrink-0">
              <div className="pr-2">
                <p className="font-display text-[44px] font-semibold leading-none tracking-[-0.035em] text-[#0B0F17] tabular-nums">
                  {spotlightProfile.returnRatePct}%
                </p>
                <p className="text-[12px] font-medium text-slate-600 mt-1 tabular-nums">
                  return rate · {spotlightProfile.totalCustomers.toLocaleString("en-IN")} members
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/c/${spotlightCafe.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/80 hover:bg-white border border-[#0B0F17]/15 px-5 py-3 text-[13.5px] font-semibold text-[#0B0F17] shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  <QrCode className="w-4 h-4" style={{ color: spotlightCafe.brand_color }} />
                  Preview QR Pass
                </Link>
                <Link
                  href={`/admin/${spotlightCafe.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B0F17] hover:bg-neutral-800 text-white px-5 py-3 text-[13.5px] font-semibold shadow-dark-pill transition-all duration-200 hover:-translate-y-0.5"
                >
                  Open Admin
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ZONE 4: Full-Width Frosted How-It-Works Strip */}
      <section className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 pb-12">
        <div className="mb-6">
          <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-600">
            How it works
          </p>
          <h2 className="mt-1 text-3xl md:text-4xl font-semibold tracking-[-0.03em] text-[#0B0F17]">
            Four steps to repeat visits.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          {[
            {
              num: "01",
              title: "Print Table QR",
              desc: "Download your branded QR card from Settings and place it on every table.",
            },
            {
              num: "02",
              title: "Guest Checks In",
              desc: "Name, +91 WhatsApp number, DOB, and opt-in completed in seconds.",
            },
            {
              num: "03",
              title: "Redeem at Counter",
              desc: "Single-use barcode pass verified and locked by staff in one tap.",
            },
            {
              num: "04",
              title: "Auto WhatsApp Drops",
              desc: "Birthday treats and 30-day comeback offers sent automatically.",
            },
          ].map((step) => (
            <div
              key={step.num}
              className="glass-card rounded-[28px] p-6 h-full flex flex-col transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/75"
            >
              <span className="font-mono text-[12px] font-semibold tracking-[0.1em] text-slate-500">
                {step.num}
              </span>
              <div className="mt-5">
                <h3 className="font-semibold text-[17px] tracking-[-0.02em] text-[#0B0F17]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-slate-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter className="mt-auto w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14" />

      {/* Centered Floating Dark Pill Dock */}
      <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center pointer-events-none px-4">
        <nav
          aria-label="Quick navigation"
          className="pointer-events-auto dark-glass-pill rounded-full px-5 py-2.5 flex items-center gap-5 text-white"
        >
          <a
            href="#passes"
            className="text-[13px] font-semibold text-white/90 hover:text-white transition-colors"
          >
            Passes
          </a>
          <span className="w-px h-4 bg-white/20" aria-hidden="true" />
          <span className="text-[13px] font-medium text-white/80 tabular-nums whitespace-nowrap">
            {cinnacinProfile.totalCustomers.toLocaleString("en-IN")} guests
          </span>
          <span className="w-px h-4 bg-white/20" aria-hidden="true" />
          <Link
            href={`/admin/${cinnacin.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0B0F17] px-3.5 py-1 text-[12.5px] font-semibold hover:bg-white/90 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </Link>
        </nav>
      </div>

      {/* Interactive Live QR Scan Preview Modal (Triggered by Hero Play Ring) */}
      <AnimatePresence>
        {qrPreviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0B0F17]/50 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setQrPreviewOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[380px]"
            >
              <button
                type="button"
                onClick={() => setQrPreviewOpen(false)}
                aria-label="Close QR preview"
                className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-[#0B0F17] text-white flex items-center justify-center shadow-lg hover:bg-neutral-800"
              >
                <X className="w-4 h-4" />
              </button>
              <PrintableQRCard cafe={cinnacin} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
