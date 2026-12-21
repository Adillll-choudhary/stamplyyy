"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarHeart,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  Gift,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Play,
  QrCode,
  Search,
  Settings,
  Sparkles,
  TicketCheck,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import {
  ConfettiBurst,
  CountUpNumber,
  RegularsLeaderboardCard,
  RetentionSplineCard,
  WeeklyCapsuleBarsCard,
} from "./AnimatedWidgets";
import { CinnacinLogoMark } from "./CinnacinLogo";
import { LiveScanRadarCard } from "./RadarWidget";
import { PrintableQRCard } from "./PrintableQRCard";
import { SiteFooter } from "./SiteFooter";
import { getCafeProfile } from "@/lib/cafe-meta";
import type {
  Cafe,
  CouponWithCustomer,
  DashboardPayload,
  ThemeVariant,
} from "@/lib/types";
import {
  daysUntilNextBirthday,
  diffInDays,
  formatIndianPhone,
  getContrastText,
  todayISODate,
} from "@/lib/validation";

interface AdminDashboardProps {
  initialData: DashboardPayload;
  allCafes: Array<Omit<Cafe, "admin_passcode">>;
}

type TabKey = "overview" | "customers" | "logs" | "settings";
type DockKey = TabKey | "qr";

const BRAND_PRESETS = [
  { label: "Cobalt", color: "#2F6BFF", surface: "#EFECE6", theme: "bakery-card" as ThemeVariant },
  { label: "Crimson", color: "#D92D20", surface: "#F7F5F2", theme: "espresso-clean" as ThemeVariant },
  { label: "Emerald", color: "#0F766E", surface: "#FFFFFF", theme: "emerald-wave" as ThemeVariant },
  { label: "Espresso", color: "#3F2A1D", surface: "#F3EFEA", theme: "bakery-card" as ThemeVariant },
];

function getHeroVisuals(cafe: Omit<Cafe, "admin_passcode">) {
  if (cafe.slug === "brew") {
    return {
      img: "/images/brew-cup.jpg",
      bg: "linear-gradient(115deg, #2B0D0C 0%, #7F1D1D 48%, #D92D20 100%)",
      scrim:
        "linear-gradient(95deg, rgba(28,8,8,0.88) 0%, rgba(127,29,29,0.68) 46%, rgba(127,29,29,0.12) 100%)",
      leaderboardGrad: "linear-gradient(155deg, #7F1D1D 0%, #B42318 55%, #EF4444 100%)",
    };
  }
  if (cafe.slug === "verdant") {
    return {
      img: "/images/verdant-drinks.jpg",
      bg: "linear-gradient(115deg, #042F2E 0%, #065F46 48%, #0F766E 100%)",
      scrim:
        "linear-gradient(95deg, rgba(4,47,46,0.9) 0%, rgba(6,95,70,0.62) 46%, rgba(6,95,70,0.1) 100%)",
      leaderboardGrad: "linear-gradient(155deg, #064E3B 0%, #0F766E 55%, #10B981 100%)",
    };
  }
  return {
    img: "/images/cinnacin-hero-wide.jpg",
    bg: "linear-gradient(115deg, #0B1E5B 0%, #1D4ED8 55%, #2F6BFF 100%)",
    scrim:
      "linear-gradient(95deg, rgba(11,30,91,0.82) 0%, rgba(11,30,91,0.34) 48%, transparent 78%)",
    leaderboardGrad: "linear-gradient(155deg, #064E3B 0%, #0F766E 58%, #10B981 100%)",
  };
}

export function AdminDashboard({ initialData, allCafes }: AdminDashboardProps) {
  const router = useRouter();
  const qrSectionRef = useRef<HTMLDivElement | null>(null);
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [tab, setTab] = useState<TabKey>("overview");
  const [activeDock, setActiveDock] = useState<DockKey>("overview");

  const [search, setSearch] = useState("");
  const [redeemQuery, setRedeemQuery] = useState("");
  const [redeemResults, setRedeemResults] = useState<CouponWithCustomer[] | null>(null);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemBurst, setRedeemBurst] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);
  const [redeemFeedback, setRedeemFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [settingsForm, setSettingsForm] = useState({
    name: initialData.cafe.name,
    tagline: initialData.cafe.tagline,
    brand_color: initialData.cafe.brand_color,
    surface_color: initialData.cafe.surface_color,
    theme_variant: initialData.cafe.theme_variant,
    logo_url: initialData.cafe.logo_url || "",
    welcome_discount_pct: initialData.cafe.welcome_discount_pct,
    birthday_discount_pct: initialData.cafe.birthday_discount_pct,
    winback_days: initialData.cafe.winback_days,
    winback_discount_pct: initialData.cafe.winback_discount_pct,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);

  const [runningAutomation, setRunningAutomation] = useState(false);
  const [automationResult, setAutomationResult] = useState<{
    birthday_sent: number;
    winback_sent: number;
    skipped_already_sent: number;
  } | null>(null);

  const cafe = data.cafe;
  const profile = getCafeProfile(cafe.slug);
  const heroVisual = getHeroVisuals(cafe);
  const today = todayISODate();

  const [extraRedemptions, setExtraRedemptions] = useState<
    Array<{ code: string; customer: string; discount: number; time: string }>
  >([]);

  const recentRedemptions = [...extraRedemptions, ...profile.recentRedemptions].slice(0, 3);

  function selectTab(next: TabKey) {
    setTab(next);
    setActiveDock(next);
  }

  function jumpToQR() {
    setTab("overview");
    setActiveDock("qr");
    setTimeout(() => {
      qrSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  }

  async function refreshDashboard() {
    const res = await fetch(`/api/admin/${cafe.slug}/dashboard`, { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as DashboardPayload;
      setData(json);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  async function handleLookupCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!redeemQuery.trim()) return;
    setRedeemLoading(true);
    setRedeemFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/${cafe.slug}/redeem?q=${encodeURIComponent(redeemQuery.trim())}`
      );
      const json = (await res.json()) as { coupons?: CouponWithCustomer[]; error?: string };
      if (!res.ok) {
        setRedeemFeedback({ type: "error", text: json.error || "Lookup failed." });
        setRedeemResults([]);
        return;
      }
      setRedeemResults(json.coupons || []);
    } finally {
      setRedeemLoading(false);
    }
  }

  async function handleRedeem(code: string) {
    setRedeemFeedback(null);
    const res = await fetch(`/api/admin/${cafe.slug}/redeem`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redeemed_by: `${cafe.name} Staff` }),
    });
    const json = (await res.json()) as { coupon?: CouponWithCustomer; error?: string };
    if (!res.ok) {
      setRedeemFeedback({ type: "error", text: json.error || "Redemption failed." });
      return;
    }

    const discount = json.coupon?.discount_pct ?? cafe.welcome_discount_pct;
    setRedeemBurst(true);
    setToastText(`Redeemed · ${discount}% applied`);
    setTimeout(() => setRedeemBurst(false), 1100);
    setTimeout(() => setToastText(null), 3200);

    setRedeemFeedback({
      type: "success",
      text: `Redeemed ${json.coupon?.code} (${discount}% off) for ${json.coupon?.customer_name}.`,
    });
    setExtraRedemptions((prev) => [
      {
        code: json.coupon?.code || code,
        customer: json.coupon?.customer_name || "Guest",
        discount,
        time: "Just now",
      },
      ...prev,
    ]);
    setRedeemResults((prev) =>
      prev
        ? prev.map((c) => (c.code === code && json.coupon ? json.coupon : c))
        : null
    );
    await refreshDashboard();
  }

  async function handleRunAutomation() {
    setRunningAutomation(true);
    setAutomationResult(null);
    try {
      const res = await fetch(`/api/admin/${cafe.slug}/test-cron`, { method: "POST" });
      if (res.ok) {
        const summary = await res.json();
        setAutomationResult(summary);
        setToastText("WhatsApp automation checked");
        setTimeout(() => setToastText(null), 3000);
        await refreshDashboard();
      }
    } finally {
      setRunningAutomation(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage(null);
    try {
      const res = await fetch(`/api/cafes/${cafe.slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const json = (await res.json()) as { cafe?: Omit<Cafe, "admin_passcode">; error?: string };
      if (!res.ok) {
        setSettingsMessage(`Error: ${json.error || "Failed to save settings."}`);
        return;
      }
      if (json.cafe) {
        setData((prev) => ({ ...prev, cafe: json.cafe! }));
      }
      setSettingsMessage("Saved! Check-in page and printable QR card updated.");
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.customers;
    return data.customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.phone.replace(/\s/g, "").includes(q.replace(/\s/g, ""))
    );
  }, [data.customers, search]);

  const upcomingBirthdays = useMemo(
    () =>
      data.customers
        .map((c) => ({ ...c, daysAway: daysUntilNextBirthday(c.dob, today) }))
        .filter((c) => c.daysAway <= 7)
        .sort((a, b) => a.daysAway - b.daysAway),
    [data.customers, today]
  );

  const dueWinbackList = useMemo(
    () =>
      data.customers
        .map((c) => ({ ...c, idleDays: diffInDays(c.last_visit_date, today) }))
        .filter((c) => c.whatsapp_opt_in && c.idleDays >= cafe.winback_days)
        .sort((a, b) => b.idleDays - a.idleDays)
        .slice(0, 2),
    [data.customers, cafe.winback_days, today]
  );

  const statCards = [
    {
      label: "Total Customers",
      value: profile.totalCustomers,
      sub: `+${profile.weeklyGrowth} this week`,
      icon: Users,
      tint: "rgba(238, 242, 255, 0.72)",
      iconBg: "#2F6BFF",
    },
    {
      label: "Visits This Month",
      value: profile.visitsThisMonth,
      sub: `${profile.activeCoupons} active coupons`,
      icon: TrendingUp,
      tint: "rgba(255, 241, 230, 0.74)",
      iconBg: "#F38B57",
    },
    {
      label: "Upcoming Birthdays",
      value: profile.upcomingBirthdays7d,
      sub: "Next 7 days",
      icon: CalendarHeart,
      tint: "rgba(255, 240, 245, 0.74)",
      iconBg: "#E85C82",
    },
    {
      label: `${cafe.winback_days}d Win-Back Due`,
      value: profile.dueForWinback,
      sub: "Queued for nudge",
      icon: Clock3,
      tint: "rgba(255, 247, 224, 0.74)",
      iconBg: "#D98A1C",
    },
    {
      label: "Messages Sent",
      value: profile.messagesSentMonth,
      sub: `${profile.redeemedCoupons} redeemed`,
      icon: MessageCircle,
      tint: "rgba(220, 245, 238, 0.72)",
      iconBg: "#0F766E",
    },
  ];

  const navItems: Array<{ id: TabKey; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "customers", label: "Guests", icon: Users },
    { id: "logs", label: "Logs", icon: MessageCircle },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const codePlaceholder = `${cafe.slug.slice(0, 3).toUpperCase()}-BDY-8421`;

  return (
    <div className="min-h-screen w-full apple-mesh-bg flex flex-col pb-28 overflow-x-hidden">
      {/* Celebratory Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 dark-glass-pill rounded-full px-5 py-2.5 text-[13px] font-semibold text-white flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {toastText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Floating Top Bar (Full-Width Edge-to-Edge) */}
      <header className="sticky top-0 z-30 pt-4 pb-2 w-full">
        <div className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 flex items-center justify-between gap-4">
          {/* Left: Stamply logo + active cafe name */}
          <Link
            href="/"
            className="glass-pill rounded-full pl-2 pr-4 py-1.5 flex items-center gap-2.5 min-w-0 shrink-0 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/85"
          >
            <CinnacinLogoMark size={28} variant="cobalt" animated={false} />
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-[15.5px] font-semibold tracking-[-0.02em] text-[#0B0F17]">
                Stamply
              </span>
              <span className="hidden sm:inline-block text-slate-400">·</span>
              <span className="hidden sm:inline-block text-[13px] font-medium text-slate-600 truncate">
                {cafe.name} · {profile.neighborhood}
              </span>
            </div>
          </Link>

          {/* Center: Frosted glass tenant switcher pill */}
          <div className="hidden md:flex items-center gap-1 glass-pill rounded-full p-1 bg-white/70">
            {allCafes.map((c) => (
              <Link
                key={c.slug}
                href={`/admin/${c.slug}`}
                className={`px-4 py-1.5 rounded-full text-[12.5px] font-semibold transition-all duration-200 ${
                  c.slug === cafe.slug
                    ? "bg-[#0B0F17] text-white shadow-sm"
                    : "text-slate-600 hover:text-[#0B0F17]"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>

          {/* Right: QR Page ↗, WhatsApp Active, Sign out */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/c/${cafe.slug}`}
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 glass-pill rounded-full px-4 py-2 text-[12.5px] font-semibold text-[#0B0F17] hover:bg-white transition-all duration-200 hover:-translate-y-0.5"
            >
              QR Page
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </Link>

            <button
              type="button"
              onClick={handleRunAutomation}
              disabled={runningAutomation}
              className="hidden xl:inline-flex items-center gap-2 glass-pill rounded-full px-4 py-2 text-[12.5px] font-semibold text-[#0B0F17] hover:bg-white transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              {runningAutomation ? "Checking..." : "WhatsApp Active"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 glass-pill rounded-full p-2.5 sm:px-4 sm:py-2 text-[12.5px] font-semibold text-slate-700 hover:text-red-600 hover:bg-white transition-colors"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <motion.main
        key={cafe.slug}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14 pt-3 pb-8 space-y-6 flex-1"
      >
        {/* Full-Bleed 4K Cafe Hero Banner */}
        <section
          className="relative w-full min-h-[250px] lg:min-h-[290px] rounded-[32px] lg:rounded-[36px] overflow-hidden border border-white/60 shadow-[0_28px_72px_-18px_rgba(15,23,42,0.22)] flex flex-col justify-between"
          style={{ background: heroVisual.bg }}
        >
          {/* Dynamic Full-Bleed 4K Tenant Photography */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroVisual.img}
            alt={cafe.name}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />

          {/* Smooth Editorial Blend Scrim */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: heroVisual.scrim }}
          />

          {/* Top-left subtle glass pill */}
          <div className="relative z-10 p-6 sm:p-8 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-xl border border-white/30 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              December 2026 · Live
            </span>
          </div>

          {/* Bottom Content: Left Wide Display Typography + Right Inside-Hero Glass Nav Pills */}
          <div className="relative z-10 p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.035em] leading-[0.98] text-white">
                {cafe.name}.
              </h1>
              <p className="mt-2.5 text-[15px] sm:text-[16px] text-white/90 font-normal tracking-[-0.01em] tabular-nums">
                {profile.totalCustomers.toLocaleString("en-IN")} loyalty members · {profile.returnRatePct}% return rate · {profile.messagesSentMonth} WhatsApp drops sent
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/c/${cafe.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B0F17] hover:bg-white/90 px-5 py-2.5 text-[13.5px] font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                >
                  QR Check-In
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleRunAutomation}
                  disabled={runningAutomation}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B0F17]/55 backdrop-blur-xl border border-white/30 text-white hover:bg-[#0B0F17]/75 px-5 py-2.5 text-[13.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                  {runningAutomation ? "Running Check..." : "Run Auto Check"}
                </button>
              </div>
            </div>

            {/* Inside-Hero Floating Glass Nav Pills */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-2xl border border-white/30 p-1.5 self-start lg:self-end overflow-x-auto no-scrollbar max-w-full">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-all duration-200 ${
                      active
                        ? "bg-[#0B0F17] text-white shadow-md"
                        : "text-white/90 hover:bg-white/20"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Automation Sync Result Banner */}
        <AnimatePresence>
          {automationResult && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="glass-card rounded-[24px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 text-[13.5px]">
                <span className="w-8 h-8 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <p className="text-slate-700">
                  <strong className="text-[#0B0F17]">Automation check complete:</strong>{" "}
                  {automationResult.birthday_sent} birthday · {automationResult.winback_sent} win-back ·{" "}
                  {automationResult.skipped_already_sent} already sent.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectTab("logs")}
                className="rounded-full bg-[#0B0F17] text-white px-4 py-1.5 text-[12px] font-semibold hover:bg-neutral-800"
              >
                View Logs →
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* KPI Row (5 Equal Frosted Glass Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                style={{ backgroundColor: stat.tint }}
                className="rounded-[28px] p-6 backdrop-blur-2xl border border-white/75 shadow-[0_16px_40px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <span className="text-[12px] font-semibold text-slate-700 leading-snug">
                    {stat.label}
                  </span>
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: stat.iconBg }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-display text-4xl xl:text-[42px] font-semibold leading-none text-[#0B0F17] tracking-[-0.03em] tabular-nums">
                    <CountUpNumber value={stat.value} />
                  </p>
                  <p className="text-[12px] font-medium text-slate-600 mt-2">
                    {stat.sub}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Animated Tab Views */}
        <AnimatePresence mode="wait">
          {/* ===================== TAB 1: OVERVIEW ===================== */}
          {tab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* Analytics Row (4 Equal-Height Glass Cards) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 items-stretch">
                <LiveScanRadarCard
                  customers={data.customers}
                  cafeName={cafe.name}
                  brandColor={cafe.brand_color}
                />
                <RetentionSplineCard
                  series={profile.returnSeries}
                  badge="Jul – Dec 2026"
                />
                <WeeklyCapsuleBarsCard scans={profile.weeklyScans} />
                <RegularsLeaderboardCard
                  entries={profile.leaderboard}
                  accentImageUrl={cafe.hero_image_url}
                  gradient={heroVisual.leaderboardGrad}
                />
              </div>

              {/* Balanced Row 1 (7 / 5 equal height — zero dead whitespace) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                {/* Left 7: Counter Coupon Redemption Glass Sheet */}
                <div className="xl:col-span-7 glass-card rounded-[32px] p-6 sm:p-7 relative overflow-hidden flex flex-col">
                  <ConfettiBurst active={redeemBurst} />

                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                      style={{ backgroundColor: cafe.brand_color }}
                    >
                      <TicketCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                        Quick verify
                      </p>
                      <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#0B0F17] leading-tight">
                        Counter Coupon Redemption
                      </h3>
                    </div>
                  </div>

                  <form onSubmit={handleLookupCoupon} className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={`Enter phone or code, e.g. ${codePlaceholder}`}
                        value={redeemQuery}
                        onChange={(e) => setRedeemQuery(e.target.value)}
                        className="w-full rounded-full border border-white/80 bg-white/70 backdrop-blur-md pl-11 pr-4 py-3 text-[13.5px] font-mono text-[#0B0F17] placeholder:text-slate-500 focus:bg-white focus:border-[#0B0F17]/30 transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={redeemLoading}
                      className="rounded-full bg-[#0B0F17] text-white hover:bg-neutral-800 px-6 py-3 text-[13.5px] font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 shrink-0 disabled:opacity-60"
                    >
                      {redeemLoading ? "Checking..." : "Lookup Coupon"}
                    </button>
                  </form>

                  <AnimatePresence>
                    {redeemFeedback && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`mt-3 rounded-2xl px-4 py-2.5 text-[13px] font-medium flex items-center gap-2 ${
                          redeemFeedback.type === "success"
                            ? "bg-[#DCF5EE] text-emerald-900 border border-emerald-200/70"
                            : "bg-[#FFF0F5] text-rose-700 border border-rose-200/70"
                        }`}
                      >
                        {redeemFeedback.type === "success" ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" />
                        )}
                        {redeemFeedback.text}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {redeemResults !== null && (
                    <div className="mt-3 space-y-2">
                      {redeemResults.length === 0 ? (
                        <p className="text-[13px] text-slate-600 py-3 text-center rounded-2xl bg-white/50">
                          No coupons matched &ldquo;{redeemQuery}&rdquo;.
                        </p>
                      ) : (
                        redeemResults.map((c) => (
                          <div
                            key={c.id}
                            className="glass-tile rounded-[22px] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-[14px] font-bold text-[#0B0F17]">
                                  {c.code}
                                </span>
                                <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#0B0F17]">
                                  {c.offer_type} · {c.discount_pct}%
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                    c.status === "active"
                                      ? "bg-[#DCF5EE] text-[#0F766E]"
                                      : "bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {c.status}
                                </span>
                              </div>
                              <p className="text-[12px] text-slate-600 mt-0.5">
                                {c.customer_name} · {formatIndianPhone(c.customer_phone)}
                              </p>
                            </div>

                            {c.status === "active" ? (
                              <button
                                type="button"
                                onClick={() => handleRedeem(c.code)}
                                className="rounded-full px-4 py-1.5 text-[12px] font-bold text-white shadow-sm hover:opacity-95"
                                style={{ backgroundColor: cafe.brand_color }}
                              >
                                Mark Redeemed
                              </button>
                            ) : (
                              <span className="text-[12px] font-semibold text-slate-500">
                                Already used
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Crisp 3-Card Row of Recent Redemptions */}
                  <div className="mt-5 pt-4 border-t border-white/60">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                        Recent Redemptions
                      </p>
                      <span className="text-[12px] font-medium text-slate-600 tabular-nums">
                        {profile.redeemedCoupons} this month
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {recentRedemptions.map((item, idx) => {
                        const badgeColors = [
                          "bg-[#DCF5EE] text-emerald-800",
                          "bg-[#DCE8FF] text-blue-800",
                          "bg-[#FFF7E0] text-amber-900",
                        ];
                        return (
                          <div
                            key={`${item.code}-${item.time}`}
                            className="glass-tile rounded-[20px] p-4 flex flex-col justify-between transition-all duration-200 hover:bg-white/75"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[12.5px] font-bold text-[#0B0F17] truncate">
                                {item.code}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold shrink-0 ${
                                  badgeColors[idx % badgeColors.length]
                                }`}
                              >
                                -{item.discount}%
                              </span>
                            </div>
                            <p className="text-[12px] text-slate-600 mt-2 truncate">
                              {item.customer} · {item.time}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right 5: Upcoming Birthdays (7d) */}
                <div className="xl:col-span-5 rounded-[32px] bg-[#FFF0F5]/75 backdrop-blur-2xl border border-white/75 p-6 sm:p-7 shadow-[0_16px_40px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-2xl bg-white text-coralPink flex items-center justify-center shadow-sm">
                        <Gift className="w-4 h-4" />
                      </span>
                      <h3 className="font-semibold text-[18px] text-[#0B0F17] tracking-[-0.02em]">
                        Upcoming Birthdays (7d)
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#FCE0E9] text-rose-800 px-3 py-1 text-[11px] font-bold">
                      {cafe.birthday_discount_pct}% off
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {upcomingBirthdays.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-[20px] bg-white/90 backdrop-blur-md border border-white px-4 py-3 shadow-[0_4px_14px_rgba(15,23,42,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#0B0F17] truncate">
                            {c.full_name}
                          </p>
                          <p className="text-[12px] text-slate-600 font-mono">
                            Dec {c.dob.slice(8, 10)} · {formatIndianPhone(c.phone)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold shrink-0 ${
                            c.daysAway === 0
                              ? "bg-coralPink text-white shadow-sm"
                              : "bg-[#DCE8FF] text-indigo-800"
                          }`}
                        >
                          {c.daysAway === 0 ? "Today" : `In ${c.daysAway}d`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Balanced Row 2 (7 / 5 equal height — flush bottom!) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                {/* Left 7: Win-Back + Recent WhatsApp Automations */}
                <div className="xl:col-span-7 flex flex-col gap-5 lg:gap-6">
                  <div className="glass-card rounded-[32px] p-6 sm:p-7">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-2xl bg-[#FFF7E0] text-amber-800 flex items-center justify-center">
                          <Clock3 className="w-4 h-4" />
                        </span>
                        <h3 className="font-semibold text-[18px] text-[#0B0F17] tracking-[-0.02em]">
                          Due for {cafe.winback_days}-Day Win-Back
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#FFF7E0] text-amber-900 px-3 py-1 text-[11px] font-bold">
                        {cafe.winback_discount_pct}% offer
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {dueWinbackList.map((c) => (
                        <div
                          key={c.id}
                          className="glass-tile flex items-center justify-between rounded-[20px] px-4 py-3.5 transition-all duration-200 hover:bg-white/75"
                        >
                          <div>
                            <p className="text-[14px] font-semibold text-[#0B0F17]">
                              {c.full_name}
                            </p>
                            <p className="text-[12px] text-slate-600 font-mono">
                              {formatIndianPhone(c.phone)} · Last visit {c.last_visit_date}
                            </p>
                          </div>
                          <span className="rounded-full bg-butter text-[#0B0F17] px-3 py-1 text-[11px] font-bold shrink-0">
                            {c.idleDays}d ago
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent WhatsApp Automations */}
                  <div className="glass-card rounded-[32px] p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-2xl bg-[#DCF5EE] text-[#0F766E] flex items-center justify-center">
                            <MessageCircle className="w-4 h-4" />
                          </span>
                          <h3 className="font-semibold text-[18px] text-[#0B0F17] tracking-[-0.02em]">
                            Recent WhatsApp Automations
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => selectTab("logs")}
                          className="text-[12.5px] font-semibold text-slate-600 hover:text-[#0B0F17] transition-colors"
                        >
                          View all →
                        </button>
                      </div>

                      <div className="divide-y divide-white/65">
                        {profile.recentAutomations.map((row) => (
                          <div
                            key={`${row.name}-${row.time}`}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <p className="text-[13.5px] font-semibold text-[#0B0F17] truncate">
                              {row.name}
                              <span className="text-slate-400 font-normal mx-1.5">·</span>
                              <span className="text-slate-600 font-medium">{row.campaign}</span>
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold shrink-0 ${
                                row.status === "Redeemed"
                                  ? "bg-[#DCE8FF] text-indigo-800"
                                  : row.status === "Delivered"
                                  ? "bg-[#FFF7E0] text-amber-900"
                                  : "bg-[#DCF5EE] text-emerald-800"
                              }`}
                            >
                              {row.doubleCheck ? (
                                <CheckCheck className="w-3.5 h-3.5" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                              {row.status} · {row.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 5: Spotlight-Style Printable Table QR */}
                <div ref={qrSectionRef} className="xl:col-span-5">
                  <PrintableQRCard cafe={cafe} />
                </div>
              </div>
            </motion.div>
          )}

          {/* ===================== TAB 2: CUSTOMERS ===================== */}
          {tab === "customers" && (
            <motion.div
              key="customers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="glass-card rounded-[32px] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#0B0F17]">
                    Customer Directory
                  </h2>
                  <p className="text-[13px] text-slate-600 mt-0.5">
                    Showing recent records ({profile.totalCustomers.toLocaleString("en-IN")} total loyalty members at {cafe.name}).
                  </p>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search name or +91..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-full border border-white/80 bg-white/70 pl-9 pr-4 py-2 text-[13px] text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                  <a
                    href={`/api/admin/${cafe.slug}/customers/export`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0F17] text-white hover:bg-neutral-800 px-4 py-2 text-[12.5px] font-semibold shrink-0 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </a>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 px-4">WhatsApp Phone</th>
                      <th className="py-3 px-4">Birthday</th>
                      <th className="py-3 px-4">Visits</th>
                      <th className="py-3 px-4">Last Visit</th>
                      <th className="py-3 pl-4">Opt-In</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/60 text-[13.5px]">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500">
                          No customers match your search.
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((c) => {
                        const bdayDays = daysUntilNextBirthday(c.dob, today);
                        const idleDays = diffInDays(c.last_visit_date, today);
                        return (
                          <tr key={c.id} className="hover:bg-white/50 transition-colors">
                            <td className="py-3.5 pr-4 font-semibold text-[#0B0F17]">
                              {c.full_name}
                              {bdayDays === 0 && (
                                <span className="ml-2 rounded-full bg-[#FFF0F5] text-rose-800 px-2.5 py-0.5 text-[11px] font-bold">
                                  Today
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[12.5px] text-slate-600">
                              {formatIndianPhone(c.phone)}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[12.5px] text-slate-600">
                              {c.dob}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center justify-center rounded-full bg-[#DCE8FF] px-2.5 py-0.5 text-[12px] font-bold text-indigo-900 tabular-nums">
                                {c.visit_count}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-[12.5px] text-slate-600">
                              <span>{c.last_visit_date}</span>
                              {idleDays >= cafe.winback_days && (
                                <span className="ml-2 rounded-full bg-[#FFF7E0] text-amber-900 px-2 py-0.5 text-[11px] font-semibold">
                                  {idleDays}d idle
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 pl-4">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  c.whatsapp_opt_in
                                    ? "bg-[#DCF5EE] text-[#0F766E]"
                                    : "bg-slate-200/70 text-slate-600"
                                }`}
                              >
                                {c.whatsapp_opt_in ? "Opted In" : "No"}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ===================== TAB 3: WHATSAPP LOGS ===================== */}
          {tab === "logs" && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="glass-card rounded-[32px] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#0B0F17]">
                    WhatsApp Message Logs
                  </h2>
                  <p className="text-[13px] text-slate-600 mt-0.5">
                    Delivery audit trail from automated daily birthday and win-back campaigns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunAutomation}
                  disabled={runningAutomation}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0F17] text-white hover:bg-neutral-800 px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {runningAutomation ? "Running..." : "Run Auto Check"}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      <th className="py-3 pr-4">Recipient</th>
                      <th className="py-3 px-4">Campaign</th>
                      <th className="py-3 px-4">Template</th>
                      <th className="py-3 px-4">Coupon</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 pl-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/60 text-[13px]">
                    {data.message_logs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-500">
                          No messages logged yet.
                        </td>
                      </tr>
                    ) : (
                      data.message_logs.map((log) => (
                        <tr key={log.id} className="hover:bg-white/50 transition-colors">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-[#0B0F17]">{log.customer_name}</p>
                            <p className="font-mono text-[11.5px] text-slate-600">
                              {formatIndianPhone(log.phone)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                log.campaign_type === "birthday"
                                  ? "bg-[#FFF0F5] text-rose-800"
                                  : "bg-[#FFF7E0] text-amber-900"
                              }`}
                            >
                              {log.campaign_type}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[12px] text-slate-600">
                            {log.template_name}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[12px] font-semibold text-[#0B0F17]">
                            {log.coupon_code || "—"}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                                log.status === "sent"
                                  ? "bg-[#DCF5EE] text-[#0F766E]"
                                  : log.status === "dry_run"
                                  ? "bg-[#DCE8FF] text-indigo-800"
                                  : "bg-[#FFF0F5] text-red-700"
                              }`}
                            >
                              {log.status === "dry_run" ? "queued" : log.status}
                            </span>
                          </td>
                          <td className="py-3.5 pl-4 font-mono text-[11.5px] text-slate-600">
                            {log.sent_at.slice(0, 16).replace("T", " ")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ===================== TAB 4: SETTINGS & QR ===================== */}
          {tab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch"
            >
              <form
                onSubmit={handleSaveSettings}
                className="xl:col-span-7 glass-card rounded-[32px] p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#0B0F17]">
                    Cafe Brand &amp; Automation Settings
                  </h2>
                  <p className="text-[13px] text-slate-600 mt-0.5">
                    Changes update your public check-in page and printable QR card immediately.
                  </p>
                </div>

                {settingsMessage && (
                  <div
                    className={`rounded-2xl px-4 py-3 text-[13px] font-medium ${
                      settingsMessage.startsWith("Error")
                        ? "bg-[#FFF0F5] text-red-700 border border-rose-200/70"
                        : "bg-[#DCF5EE] text-emerald-900 border border-emerald-200/70"
                    }`}
                  >
                    {settingsMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Cafe Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.name}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, name: e.target.value }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[14px] text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Logo URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="https://... or /images/..."
                      value={settingsForm.logo_url}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, logo_url: e.target.value }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[14px] text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                    Card Tagline
                  </label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[14px] text-[#0B0F17] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Brand Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={settingsForm.brand_color}
                        onChange={(e) =>
                          setSettingsForm((s) => ({ ...s, brand_color: e.target.value }))
                        }
                        className="w-11 h-11 rounded-xl border border-white cursor-pointer bg-white p-1"
                      />
                      <input
                        type="text"
                        value={settingsForm.brand_color}
                        onChange={(e) =>
                          setSettingsForm((s) => ({ ...s, brand_color: e.target.value }))
                        }
                        className="flex-1 rounded-2xl border border-white/80 bg-white/70 px-3.5 py-2.5 text-[14px] font-mono text-[#0B0F17] focus:bg-white"
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                      {BRAND_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            setSettingsForm((s) => ({
                              ...s,
                              brand_color: p.color,
                              surface_color: p.surface,
                              theme_variant: p.theme,
                            }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-white"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      QR Check-in Card Theme
                    </label>
                    <select
                      value={settingsForm.theme_variant}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          theme_variant: e.target.value as ThemeVariant,
                        }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-3 text-[14px] text-[#0B0F17] focus:bg-white"
                    >
                      <option value="bakery-card">Bakery Card (Cobalt / Cream Arch)</option>
                      <option value="espresso-clean">Espresso Clean (Studio Minimal)</option>
                      <option value="emerald-wave">Emerald Wave (Curved Botanical Hero)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/60">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Birthday Discount %
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      required
                      value={settingsForm.birthday_discount_pct}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          birthday_discount_pct: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[15px] font-mono text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Win-Back Days
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      required
                      value={settingsForm.winback_days}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          winback_days: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[15px] font-mono text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600 mb-1.5">
                      Win-Back Discount %
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      required
                      value={settingsForm.winback_discount_pct}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          winback_discount_pct: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-2xl border border-white/80 bg-white/70 px-4 py-2.5 text-[15px] font-mono text-[#0B0F17] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="rounded-full px-6 py-3 text-[13.5px] font-semibold shadow-dark-pill transition-all hover:-translate-y-0.5 disabled:opacity-60"
                    style={{
                      backgroundColor: settingsForm.brand_color,
                      color: getContrastText(settingsForm.brand_color),
                    }}
                  >
                    {savingSettings ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </form>

              <div className="xl:col-span-5">
                <PrintableQRCard
                  cafe={{
                    ...cafe,
                    name: settingsForm.name,
                    brand_color: settingsForm.brand_color,
                    surface_color: settingsForm.surface_color,
                    birthday_discount_pct: settingsForm.birthday_discount_pct,
                    welcome_discount_pct: settingsForm.welcome_discount_pct,
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>

      <SiteFooter className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14" />

      {/* Centered Ultra-Sleek Dark Floating Pill Dock */}
      <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center pointer-events-none px-4">
        <nav
          aria-label="Dashboard quick dock"
          className="pointer-events-auto dark-glass-pill text-white rounded-full px-4 py-2 flex items-center gap-1"
        >
          {[
            { id: "overview" as DockKey, label: "Overview", icon: LayoutDashboard, onClick: () => { selectTab("overview"); window.scrollTo({ top: 0, behavior: "smooth" }); } },
            { id: "customers" as DockKey, label: "Guests", icon: Users, onClick: () => { selectTab("customers"); window.scrollTo({ top: 0, behavior: "smooth" }); } },
            { id: "logs" as DockKey, label: "Logs", icon: MessageCircle, onClick: () => { selectTab("logs"); window.scrollTo({ top: 0, behavior: "smooth" }); } },
            { id: "qr" as DockKey, label: "QR", icon: QrCode, onClick: jumpToQR },
            { id: "settings" as DockKey, label: "Settings", icon: Settings, onClick: () => { selectTab("settings"); window.scrollTo({ top: 0, behavior: "smooth" }); } },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeDock === item.id;
            return (
              <button
                key={`dock-${item.id}`}
                type="button"
                onClick={item.onClick}
                className={`relative rounded-full px-3.5 sm:px-4 py-2 flex items-center gap-1.5 text-[12.5px] font-semibold transition-colors ${
                  active ? "text-[#0B0F17]" : "text-white/75 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adminDarkDockPill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-sm"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="hidden sm:inline relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
