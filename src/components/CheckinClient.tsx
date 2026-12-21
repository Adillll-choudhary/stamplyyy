"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  MessageCircle,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ConfettiBurst } from "./AnimatedWidgets";
import { Barcode } from "./Barcode";
import { SiteFooter } from "./SiteFooter";
import { getCafeProfile } from "@/lib/cafe-meta";
import type { Cafe, Coupon, Customer } from "@/lib/types";
import { formatIndianPhone, getContrastText } from "@/lib/validation";

interface CheckinClientProps {
  cafe: Omit<Cafe, "admin_passcode">;
}

interface SuccessData {
  customer: Customer;
  coupon: Coupon;
  is_returning: boolean;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function CheckinClient({ cafe }: CheckinClientProps) {
  const [fullName, setFullName] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [dobDay, setDobDay] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobYear, setDobYear] = useState("");
  const [optIn, setOptIn] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessData | null>(null);
  const [copied, setCopied] = useState(false);

  const years = useMemo(() => {
    const current = new Date().getFullYear();
    const list: number[] = [];
    for (let y = current - 12; y >= 1940; y--) list.push(y);
    return list;
  }, []);

  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), []);
  const btnTextColor = getContrastText(cafe.brand_color);

  const isEmerald = cafe.theme_variant === "emerald-wave";
  const isEspresso = cafe.theme_variant === "espresso-clean";
  const isBakery = cafe.theme_variant === "bakery-card";
  const profile = getCafeProfile(cafe.slug);

  // Live form progress steps (4 pastel pills filling up as guest types!)
  const completedSteps = [
    fullName.trim().length >= 2,
    phoneInput.replace(/\D/g, "").length === 10,
    Boolean(dobDay && dobMonth && dobYear),
    optIn,
  ];
  const progressCount = completedSteps.filter(Boolean).length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    const cleanDigits = phoneInput.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      setError("Please enter a valid 10-digit Indian WhatsApp number.");
      return;
    }
    if (!dobDay || !dobMonth || !dobYear) {
      setError("Please select your complete date of birth (day, month, year).");
      return;
    }
    if (!optIn) {
      setError("Please agree to receive birthday & exclusive cafe offers on WhatsApp.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/cafes/${cafe.slug}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: `+91${cleanDigits.slice(-10)}`,
          dob_day: Number(dobDay),
          dob_month: Number(dobMonth),
          dob_year: Number(dobYear),
          whatsapp_opt_in: optIn,
        }),
      });
      const json = (await res.json()) as Partial<SuccessData> & { error?: string };
      if (!res.ok) {
        setError(json.error || "Could not complete check-in. Please try again.");
        return;
      }
      setSuccess(json as SuccessData);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyCode(code: string) {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleReset() {
    setSuccess(null);
    setFullName("");
    setPhoneInput("");
    setDobDay("");
    setDobMonth("");
    setDobYear("");
    setOptIn(false);
    setError(null);
  }

  // --------------------------------------------------------------------------
  // THANK YOU LOYALTY PASS VIEW (Spring pop + confetti burst!)
  // --------------------------------------------------------------------------
  if (success) {
    const firstName = success.customer.full_name.trim().split(/\s+/)[0];
    const visitCount = success.customer.visit_count;
    const stampDots = Math.min(6, Math.max(1, visitCount % 6 === 0 ? 6 : visitCount % 6));

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 pastel-backdrop">
        <div className="w-full max-w-[396px] relative">
          <ConfettiBurst active={true} />

          <div className="mb-4 flex items-center justify-between px-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-600 hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Cafes
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-sageSoft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-sageTeal">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Checked In
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="rounded-[36px] p-5 pb-6 collectible-card relative overflow-hidden"
            style={{
              backgroundColor: isBakery ? cafe.surface_color : "#FFFFFF",
            }}
          >
            {/* Branded Arch / Hero Header */}
            <div
              className="relative rounded-[28px] overflow-hidden px-5 pt-5 pb-6 text-center"
              style={{
                backgroundColor: cafe.brand_color,
                color: btnTextColor,
              }}
            >
              {cafe.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={
                    cafe.slug === "cinnacin"
                      ? "/images/cinnacin-logo-cream.svg"
                      : cafe.logo_url
                  }
                  alt={cafe.name}
                  className="w-14 h-14 rounded-2xl object-cover mx-auto mb-2 shadow-soft"
                />
              ) : null}

              <p
                className={
                  isBakery
                    ? "font-script text-[50px] leading-none font-semibold"
                    : isEspresso
                    ? "font-display text-[38px] leading-none font-bold uppercase tracking-[0.06em]"
                    : "text-[28px] leading-none font-bold tracking-tight"
                }
              >
                {cafe.name}
              </p>

              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {success.is_returning
                  ? `Welcome back · Visit #${visitCount}`
                  : "New Regular Pass"}
              </motion.div>

              <motion.p
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.26, type: "spring", stiffness: 300, damping: 16 }}
                className="mt-3 font-display text-[48px] font-bold leading-none tracking-tight"
              >
                {success.coupon.discount_pct}% OFF
              </motion.p>
              <p className="mt-1 text-[12px] opacity-90">
                Single-use reward unlocked for {firstName}
              </p>
            </div>

            {/* Perforated ticket divider */}
            <div className="relative my-5 flex items-center">
              <span className="absolute -left-8 w-6 h-6 rounded-full bg-[#F6F2EB]" />
              <div className="w-full border-t-2 border-dashed border-black/10" />
              <span className="absolute -right-8 w-6 h-6 rounded-full bg-[#F6F2EB]" />
            </div>

            {/* Copyable Coupon Code */}
            <div className="text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
                Show this code at the counter
              </span>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleCopyCode(success.coupon.code)}
                className="mt-2 w-full flex items-center justify-center gap-2.5 rounded-2xl border border-black/10 bg-white px-4 py-3.5 shadow-sm transition-colors hover:border-black/25"
              >
                <span className="font-mono text-[20px] font-semibold tracking-[0.1em] text-ink">
                  {success.coupon.code}
                </span>
                {copied ? (
                  <Check className="w-4 h-4 text-sageTeal" />
                ) : (
                  <Copy className="w-4 h-4 text-neutral-400" />
                )}
              </motion.button>
              <p className="mt-1.5 text-[11px] text-neutral-500">
                {copied ? "Code copied!" : "Tap code to copy · Valid for 14 days"}
              </p>
            </div>

            {/* Stamp progress & spec row */}
            <div className="mt-5 grid grid-cols-2 gap-3 px-1">
              <div>
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-neutral-400 block">
                  Member
                </span>
                <span className="text-[14px] font-semibold text-ink truncate block">
                  {success.customer.full_name}
                </span>
                <span className="text-[11px] text-neutral-500 font-mono">
                  {formatIndianPhone(success.customer.phone)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-neutral-400 block mb-1">
                  Visit Streak ({visitCount})
                </span>
                <div
                  className="flex items-center justify-end gap-1.5"
                  aria-label={`${stampDots} of 6 stamps`}
                >
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <motion.span
                      key={idx}
                      aria-hidden="true"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.35 + idx * 0.06, type: "spring" }}
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold"
                      style={{
                        backgroundColor:
                          idx < stampDots ? cafe.brand_color : "rgba(20,20,20,0.08)",
                        color: idx < stampDots ? btnTextColor : "transparent",
                      }}
                    >
                      {idx < stampDots ? "✓" : ""}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>

            {/* Crisp Editorial Barcode Footer */}
            <div className="mt-5 pt-4 border-t border-black/[0.06] flex items-end justify-between gap-4 px-1">
              <div className="w-[60%]">
                <Barcode value={success.coupon.code} color="#141414" height={38} />
              </div>
              <div className="text-right leading-tight">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-neutral-400 block">
                  Perks
                </span>
                <span className="text-[12px] font-semibold text-ink block">
                  {cafe.birthday_discount_pct}% Birthday
                </span>
                <span className="text-[11px] text-neutral-500 block">
                  WhatsApp Active
                </span>
              </div>
            </div>

            {/* WhatsApp Opt-in confirmation note */}
            <div className="mt-4 rounded-2xl bg-sageSoft border border-sageTeal/20 px-3.5 py-2.5 flex items-center gap-2.5 text-[12px] text-emerald-950">
              <MessageCircle className="w-4 h-4 text-sageTeal shrink-0" />
              <span>
                You&apos;re in! Expect birthday treats &amp; exclusive drops on WhatsApp.
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 rounded-full border border-black/10 bg-white py-2.5 text-[12px] font-semibold text-ink hover:bg-neutral-50 transition-colors"
              >
                New Check-in
              </button>
              <Link
                href={`/admin/${cafe.slug}`}
                className="flex-1 rounded-full py-2.5 text-center text-[12px] font-semibold text-white bg-ink hover:bg-neutral-800 transition-colors shadow-sm"
              >
                Open Dashboard
              </Link>
            </div>
          </motion.div>
          <SiteFooter className="mt-4 border-t-0 py-2" />
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // BRANDED MOBILE-FIRST QR CHECK-IN FORM (Spring entrance + live step bar)
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 pastel-backdrop">
      <div className="w-full max-w-[404px]">
        <div className="mb-3 flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-neutral-600 hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Cafes
          </Link>
          <Link
            href={`/admin/${cafe.slug}`}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-neutral-600 hover:text-ink transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Staff Admin
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[36px] overflow-hidden collectible-card"
          style={{
            backgroundColor: isBakery ? cafe.surface_color : "#FFFFFF",
          }}
        >
          {/* THEME 1: BAKERY CARD HERO */}
          {isBakery && (
            <div className="p-4 pb-0">
              <div
                className="relative rounded-[28px] overflow-hidden h-[205px]"
                style={{ backgroundColor: cafe.brand_color }}
              >
                {cafe.hero_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <motion.img
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.8 }}
                    src={cafe.hero_image_url}
                    alt={cafe.name}
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to bottom, ${cafe.brand_color}66 0%, transparent 45%, rgba(20,20,20,0.44) 100%)`,
                  }}
                />
                <div className="absolute top-3 left-3">
                  {cafe.logo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={
                        cafe.slug === "cinnacin"
                          ? "/images/cinnacin-logo-cream.svg"
                          : cafe.logo_url
                      }
                      alt={`${cafe.name} logo`}
                      className="w-10 h-10 rounded-xl object-cover shadow-soft"
                    />
                  )}
                </div>
                <span className="absolute inset-x-0 top-7 text-center font-script text-[54px] font-semibold leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]">
                  {cafe.name}
                </span>
                <p className="absolute bottom-3 left-4 right-4 font-display text-[17px] uppercase tracking-wide text-white leading-tight drop-shadow">
                  {cafe.tagline}
                </p>
              </div>
            </div>
          )}

          {/* THEME 2: ESPRESSO CLEAN HERO */}
          {isEspresso && (
            <div
              className="px-5 pt-5 pb-3 text-center"
              style={{ backgroundColor: cafe.surface_color }}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className="font-display text-[24px] font-bold uppercase tracking-[0.06em]"
                  style={{ color: cafe.brand_color }}
                >
                  {cafe.name}
                </span>
                <span
                  className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wide"
                  style={{ backgroundColor: cafe.brand_color }}
                >
                  {cafe.welcome_discount_pct}% OFF
                </span>
              </div>
              <div className="relative h-[165px] rounded-[24px] overflow-hidden bg-[#F7F5F2]">
                {cafe.hero_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <motion.img
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    src={cafe.hero_image_url}
                    alt={cafe.name}
                    className="w-full h-full object-cover object-center"
                  />
                )}
              </div>
              <p
                className="mt-3 font-display text-[20px] font-bold uppercase tracking-wide"
                style={{ color: cafe.brand_color }}
              >
                {cafe.tagline}
              </p>
            </div>
          )}

          {/* THEME 3: EMERALD WAVE HERO */}
          {isEmerald && (
            <div
              className="relative px-5 pt-5 pb-11 text-white"
              style={{ backgroundColor: cafe.brand_color }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {cafe.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cafe.logo_url}
                      alt={cafe.name}
                      className="w-8 h-8 rounded-full object-cover bg-white"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-display text-sm font-bold">
                      {cafe.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="font-bold text-[16px] tracking-tight">{cafe.name}</span>
                </div>
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide">
                  {cafe.welcome_discount_pct}% Welcome
                </span>
              </div>

              <div className="relative h-[168px] rounded-[22px] overflow-hidden">
                {cafe.hero_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <motion.img
                    animate={{ scale: [1, 1.03, 1] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    src={cafe.hero_image_url}
                    alt={cafe.name}
                    className="w-full h-full object-cover object-center"
                  />
                )}
              </div>

              <svg
                viewBox="0 0 400 44"
                className="absolute bottom-0 left-0 w-full h-9 block"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,26 C110,48 250,-8 400,22 L400,44 L0,44 Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>
          )}

          {/* Check-in Form Body */}
          <form onSubmit={handleSubmit} className="px-5 pt-4 pb-6 space-y-4">
            {/* Live Animated 4-Step Progress Bar */}
            <div className="flex items-center justify-center gap-1.5">
              {completedSteps.map((done, i) => (
                <motion.span
                  key={i}
                  animate={{
                    width: done ? 26 : 12,
                    backgroundColor: done ? cafe.brand_color : "rgba(20,20,20,0.12)",
                  }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className="h-1.5 rounded-full block"
                />
              ))}
              <span className="ml-2 text-[10.5px] font-mono font-semibold text-neutral-400">
                {progressCount}/4
              </span>
            </div>

            <div className="text-center">
              <h1 className="text-[20px] font-bold tracking-tight text-ink">
                Join {cafe.name} Loyalty
              </h1>
              <p className="text-[13px] text-slate-600 mt-0.5">
                Get <span className="font-semibold text-ink">{cafe.welcome_discount_pct}% off today</span> +{" "}
                <span className="font-semibold text-ink">{cafe.birthday_discount_pct}% off</span> on your birthday.
              </p>
              <p className="text-[12px] font-medium text-slate-500 mt-1.5">
                {profile.regularsLabel}
              </p>
            </div>

            {/* Clean 3-Step Procedure Guide */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/80 border border-black/[0.05] px-2.5 py-3 text-center">
              {[
                { step: "1", title: "Fill details", sub: "Name & DOB" },
                { step: "2", title: "Get pass", sub: `${cafe.welcome_discount_pct}% code` },
                { step: "3", title: "Show staff", sub: "At counter" },
              ].map((item) => (
                <div key={item.step} className="flex flex-col items-center">
                  <span
                    className="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center mb-1"
                    style={{
                      backgroundColor: cafe.brand_color,
                      color: btnTextColor,
                    }}
                  >
                    {item.step}
                  </span>
                  <span className="text-[11px] font-bold text-ink leading-tight">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-neutral-500 leading-tight mt-0.5">
                    {item.sub}
                  </span>
                </div>
              ))}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: [0, -4, 4, 0] }}
                className="rounded-2xl bg-blush border border-coralPink/30 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700"
              >
                {error}
              </motion.div>
            )}

            {/* Full Name */}
            <div>
              <label
                htmlFor="full_name"
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-600 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
                required
                placeholder="e.g. Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-neutral-400 focus:border-ink transition-colors shadow-sm"
              />
            </div>

            {/* WhatsApp Number (+91 India validation) */}
            <div>
              <label
                htmlFor="whatsapp_phone"
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-600 mb-1.5"
              >
                WhatsApp Number
              </label>
              <div className="flex items-center rounded-2xl border border-black/10 bg-white overflow-hidden focus-within:border-ink transition-colors shadow-sm">
                <span className="px-3.5 py-3 text-[14px] font-semibold text-neutral-700 bg-vanilla border-r border-black/[0.06] shrink-0">
                  IN +91
                </span>
                <input
                  id="whatsapp_phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  maxLength={12}
                  placeholder="98765 43210"
                  value={phoneInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPhoneInput(digits);
                  }}
                  className="w-full px-3.5 py-3 text-[15px] font-mono text-ink placeholder:font-sans placeholder:text-neutral-400"
                />
              </div>
              <p className="mt-1 text-[11px] text-neutral-400">
                10-digit Indian mobile number starting with 6–9
              </p>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-600 mb-1.5">
                <Gift className="w-3.5 h-3.5" style={{ color: cafe.brand_color }} />
                Date of Birth
              </label>
              <div className="grid grid-cols-3 gap-2">
                <select
                  aria-label="Birth day"
                  required
                  value={dobDay}
                  onChange={(e) => setDobDay(e.target.value)}
                  className="rounded-2xl border border-black/10 bg-white px-3 py-3 text-[14px] text-ink focus:border-ink shadow-sm"
                >
                  <option value="">Day</option>
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {String(d).padStart(2, "0")}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Birth month"
                  required
                  value={dobMonth}
                  onChange={(e) => setDobMonth(e.target.value)}
                  className="rounded-2xl border border-black/10 bg-white px-2.5 py-3 text-[14px] text-ink focus:border-ink shadow-sm"
                >
                  <option value="">Month</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m.slice(0, 3)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Birth year"
                  required
                  value={dobYear}
                  onChange={(e) => setDobYear(e.target.value)}
                  className="rounded-2xl border border-black/10 bg-white px-2.5 py-3 text-[14px] text-ink focus:border-ink shadow-sm"
                >
                  <option value="">Year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Required WhatsApp Opt-In Checkbox */}
            <label className="flex items-start gap-3 rounded-2xl border border-black/[0.06] bg-white/90 p-3.5 cursor-pointer hover:bg-white transition-colors shadow-sm">
              <input
                type="checkbox"
                checked={optIn}
                onChange={(e) => setOptIn(e.target.checked)}
                required
                className="mt-0.5 w-4 h-4 rounded accent-ink shrink-0"
              />
              <span className="text-[12.5px] leading-snug text-neutral-700">
                Send me birthday &amp; exclusive cafe offers on WhatsApp.
                <span className="block text-[10.5px] text-neutral-400 mt-0.5">
                  Required · Reply STOP anytime to unsubscribe.
                </span>
              </span>
            </label>

            {/* Signature happn/Bloom black pill CTA with crisp white arrow circle */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="w-full p-2 pr-5 flex items-center justify-between text-[14px] font-bold tracking-wide transition-opacity disabled:opacity-60 shadow-pill"
              style={{
                backgroundColor: isEspresso ? cafe.brand_color : "#141414",
                color: isEspresso ? btnTextColor : "#FFFFFF",
                borderRadius: "9999px",
              }}
            >
              <span className="w-10 h-10 rounded-full bg-white text-ink flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
              <span>
                {submitting
                  ? "Creating Your Pass..."
                  : `Check In · ${cafe.welcome_discount_pct}% Off`}
              </span>
              <span className="text-[10px] font-mono opacity-65">GO</span>
            </motion.button>
          </form>
        </motion.div>

        {/* Expanded Procedure Guide below card */}
        <div className="mt-4 rounded-[28px] bg-white/85 backdrop-blur-md border border-white p-5 shadow-soft">
          <h2 className="text-[13px] font-bold text-ink mb-3">
            How it works
          </h2>
          <ol className="space-y-2.5 text-[12px] text-neutral-600">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>
                <strong className="text-ink">Scan &amp; enter details:</strong> Add your name, +91 WhatsApp number, and birthday.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>
                <strong className="text-ink">Unlock your single-use code:</strong> Your unique {cafe.welcome_discount_pct}% off pass appears right after submitting.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                <strong className="text-ink">Redeem at the counter:</strong> Show the code or tell staff your phone number when paying.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                4
              </span>
              <span>
                <strong className="text-ink">Auto WhatsApp perks:</strong> Get {cafe.birthday_discount_pct}% off on your birthday and a {cafe.winback_discount_pct}% comeback offer after {cafe.winback_days} days away.
              </span>
            </li>
          </ol>
        </div>

        <SiteFooter className="mt-5 border-t-0 py-3" />
      </div>
    </div>
  );
}
