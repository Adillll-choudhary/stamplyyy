"use client";

import React, { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Award, Sparkles } from "lucide-react";

/**
 * Smoothly animated spring counter with locale comma formatting (e.g. 1,284).
 */
export function CountUpNumber({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (latest) => Math.round(latest));
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const controls = animate(mv, value, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => {
      controls.stop();
      unsub();
    };
  }, [value, mv, rounded]);

  return (
    <span className={className}>
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/**
 * Celebratory particle burst on pass unlock or coupon redemption.
 */
export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const colors = ["#F47C98", "#F8B84E", "#2E7D6F", "#7A7FE8", "#2563EB", "#F9A97A"];
  const pieces = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const distance = 68 + (i % 3) * 34;
    return {
      id: i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 24,
      color: colors[i % colors.length],
      rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
      size: i % 3 === 0 ? 10 : 7,
      round: i % 2 === 0,
    };
  });

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0.85], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1], delay: (p.id % 4) * 0.03 }}
          style={{
            backgroundColor: p.color,
            width: p.size,
            height: p.round ? p.size : p.size * 0.55,
            borderRadius: p.round ? "9999px" : "2px",
          }}
          className="absolute shadow-sm"
        />
      ))}
    </div>
  );
}

const DEFAULT_RETURN_SERIES = [
  { label: "Jul", pct: 54 },
  { label: "Aug", pct: 59 },
  { label: "Sep", pct: 57 },
  { label: "Oct", pct: 63 },
  { label: "Nov", pct: 65 },
  { label: "Dec", pct: 68 },
];

/**
 * Curved return-rate spline chart (Jul–Dec 2026) with Dec active by default.
 */
export function RetentionSplineCard({
  series = DEFAULT_RETURN_SERIES,
  label = "Return rate",
  subtitle = "Guests visiting 2+ times",
  badge = "2026 Trend",
}: {
  series?: Array<{ label: string; pct: number }>;
  label?: string;
  subtitle?: string;
  badge?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(series.length - 1);

  const minVal = Math.min(...series.map((s) => s.pct)) - 6;
  const maxVal = Math.max(...series.map((s) => s.pct)) + 6;
  const span = Math.max(10, maxVal - minVal);
  const xs = [18, 76, 134, 192, 250, 302];

  const points = series.map((s, idx) => {
    const ratio = (s.pct - minVal) / span;
    const y = Math.round(84 - ratio * 62);
    return { x: xs[idx] ?? 302, y, label: s.label, pct: s.pct };
  });

  // Smooth cubic bezier path through data points
  const pathD = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  const lastPt = points[points.length - 1];
  const areaD = `${pathD} L ${lastPt.x} 100 L ${points[0].x} 100 Z`;
  const activePoint = points[hoveredIdx] || lastPt;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="h-full rounded-[32px] bg-white/60 backdrop-blur-2xl border border-white/75 p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col justify-between relative overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/75"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">
            {badge}
          </p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <p className="font-display text-[48px] font-bold leading-none text-ink tracking-tight">
              <CountUpNumber value={activePoint.pct} suffix="%" />
            </p>
            <span className="text-[12.5px] font-semibold text-slate-600">
              {activePoint.label}
            </span>
          </div>
          <p className="mt-1 text-[12px] text-slate-600">
            <strong className="text-ink font-semibold">{label}</strong> · {subtitle}
          </p>
        </div>

        <div className="w-10 h-10 rounded-2xl bg-blush text-coralPink flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 relative">
        <svg viewBox="0 0 320 108" className="w-full h-[108px] overflow-visible">
          <defs>
            <linearGradient id="splineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F47C98" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <motion.path
            d={areaD}
            fill="url(#splineFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          />
          <motion.path
            d={pathD}
            fill="none"
            stroke="#E2587B"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          />

          {points.map((pt, idx) => {
            const isActive = idx === hoveredIdx;
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
              >
                <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                {isActive && (
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r={11}
                    fill="#F47C98"
                    initial={{ scale: 0.6, opacity: 0.5 }}
                    animate={{ scale: 1.35, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 4}
                  fill={isActive ? "#141414" : "#FFFFFF"}
                  stroke="#E2587B"
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </g>
            );
          })}
        </svg>

        <div className="flex items-center justify-between px-1 -mt-1">
          {points.map((pt, idx) => (
            <button
              key={pt.label}
              type="button"
              onClick={() => setHoveredIdx(idx)}
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                idx === hoveredIdx
                  ? "bg-ink text-white"
                  : "text-slate-600 hover:text-ink"
              }`}
            >
              {pt.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

const DEFAULT_WEEKLY_SCANS = [
  { label: "M", full: "Mon", count: 11 },
  { label: "T", full: "Tue", count: 10 },
  { label: "W", full: "Wed", count: 14 },
  { label: "T", full: "Thu", count: 15 },
  { label: "F", full: "Fri", count: 22 },
  { label: "S", full: "Sat", count: 24 },
  { label: "S", full: "Sun", count: 16 },
];

/**
 * 7-Day (Mon–Sun) capsule bar chart with natural Fri/Sat peaks.
 */
export function WeeklyCapsuleBarsCard({
  scans = DEFAULT_WEEKLY_SCANS,
  title = "Weekly QR Scans",
}: {
  scans?: Array<{ label: string; full: string; count: number }>;
  title?: string;
}) {
  const maxCount = Math.max(...scans.map((d) => d.count), 1);
  const totalScans = scans.reduce((sum, d) => sum + d.count, 0);
  const peakIdx = scans.findIndex((d) => d.count === maxCount);
  const [activeBar, setActiveBar] = useState(peakIdx >= 0 ? peakIdx : 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="h-full rounded-[32px] bg-[#FFF4EC]/75 backdrop-blur-2xl border border-white/75 p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#FFF4EC]/90"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[18px] font-bold tracking-tight text-ink">
            {title}
          </h3>
          <p className="text-[12px] text-slate-600 mt-0.5">
            <strong className="text-ink font-semibold">{totalScans} scans</strong>{" "}
            · {scans[activeBar].full}: {scans[activeBar].count}
          </p>
        </div>
        <span className="rounded-full bg-ink text-white px-3 py-1 font-mono text-[11px] font-semibold shrink-0">
          {scans[activeBar].full}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1.5 items-end h-[126px] pt-2">
        {scans.map((d, idx) => {
          const isActive = idx === activeBar;
          const pct = Math.max(24, Math.round((d.count / maxCount) * 96));
          return (
            <button
              key={`${d.full}-${idx}`}
              type="button"
              onMouseEnter={() => setActiveBar(idx)}
              onClick={() => setActiveBar(idx)}
              className="flex flex-col items-center gap-1.5 h-full justify-end group focus:outline-none"
            >
              <div className="w-full max-w-[24px] h-[94px] rounded-full bg-white/75 p-1 flex items-end justify-center relative overflow-hidden">
                <motion.div
                  initial={{ height: "0%" }}
                  animate={{ height: `${pct}%` }}
                  transition={{
                    duration: 0.7,
                    delay: 0.1 + idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full rounded-full flex items-start justify-center pt-1.5 transition-colors"
                  style={{
                    backgroundColor: isActive ? "#141414" : "#F38B57",
                  }}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? "bg-butter" : "bg-white/90"
                    }`}
                  />
                </motion.div>
              </div>
              <span
                className={`text-[11px] font-bold ${
                  isActive ? "text-ink" : "text-slate-600"
                }`}
              >
                {d.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

const DEFAULT_LEADERBOARD = [
  { name: "Arjun K.", visits: 14 },
  { name: "Priya N.", visits: 11 },
  { name: "Ananya S.", visits: 9 },
];

/**
 * Deep teal Loyalty League leaderboard card.
 */
export function RegularsLeaderboardCard({
  entries = DEFAULT_LEADERBOARD,
  title = "Top Regulars",
  accentImageUrl = "/images/cinnacin-pastry.jpg",
  gradient = "linear-gradient(155deg, #065F46 0%, #0F766E 58%, #10B981 100%)",
}: {
  entries?: Array<{ name: string; visits: number }>;
  title?: string;
  accentImageUrl?: string | null;
  gradient?: string;
}) {
  const rowStyles = [
    { bg: "rgba(255,255,255,0.95)", text: "#0B0F17", badgeBg: "rgba(11,15,23,0.08)", rank: "#1" },
    { bg: "rgba(255,255,255,0.82)", text: "#0B0F17", badgeBg: "rgba(11,15,23,0.07)", rank: "#2" },
    { bg: "rgba(255,255,255,0.72)", text: "#0B0F17", badgeBg: "rgba(11,15,23,0.07)", rank: "#3" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      style={{ background: gradient }}
      className="h-full rounded-[32px] border border-white/30 p-6 shadow-[0_20px_48px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.35)] text-white flex flex-col justify-between relative overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5"
    >
      {/* Subtle watermarked cafe photo texture at low opacity */}
      {accentImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={accentImageUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-10 -bottom-10 w-48 h-48 object-cover rounded-full opacity-[0.14] mix-blend-luminosity"
        />
      )}
      <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10" />

      <div className="relative flex items-center justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
            December League
          </p>
          <h3 className="text-[20px] font-bold tracking-tight">{title}</h3>
        </div>
        <span className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
          <Award className="w-5 h-5 text-butter" />
        </span>
      </div>

      <div className="relative space-y-2.5">
        {entries.slice(0, 3).map((entry, idx) => {
          const st = rowStyles[idx] || rowStyles[1];
          const initials = entry.name
            .split(/\s+/)
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          return (
            <motion.div
              key={entry.name}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.18 + idx * 0.07, type: "spring", stiffness: 260, damping: 22 }}
              className="rounded-[18px] px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm transition-transform duration-150 hover:translate-x-1"
              style={{ backgroundColor: st.bg, color: st.text }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="rounded-full px-1.5 py-0.5 text-[11px] font-extrabold shrink-0"
                  style={{ backgroundColor: st.badgeBg }}
                >
                  {st.rank}
                </span>
                <span className="w-7 h-7 rounded-full bg-ink text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="font-semibold text-[13.5px] truncate">
                  {entry.name}
                </span>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold font-mono shrink-0"
                style={{ backgroundColor: st.badgeBg }}
              >
                {entry.visits}×
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
