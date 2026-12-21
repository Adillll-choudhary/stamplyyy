"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CalendarHeart, Clock3, Sparkles } from "lucide-react";
import type { Customer } from "@/lib/types";
import { formatIndianPhone } from "@/lib/validation";

interface LiveScanRadarCardProps {
  customers: Customer[];
  cafeName: string;
  brandColor?: string;
}

const AVATAR_TONES = [
  { bg: "#FCE6EC", text: "#BE123C", badge: "#2563EB" },
  { bg: "#FDF0D1", text: "#92400E", badge: "#0B6B45" },
  { bg: "#E7E8FB", text: "#3730A3", badge: "#E8754A" },
  { bg: "#DCEEE9", text: "#115E59", badge: "#2563EB" },
];

const RADAR_SLOTS = [
  { top: "24%", left: "24%" },
  { top: "22%", left: "73%" },
  { top: "68%", left: "70%" },
  { top: "70%", left: "27%" },
];

/**
 * Interactive concentric scan radar card directly inspired by the `happn` Map UI.
 * Displays active regulars orbiting around the cafe QR table beacon.
 */
export function LiveScanRadarCard({
  customers,
  cafeName,
  brandColor = "#2563EB",
}: LiveScanRadarCardProps) {
  const radarGuests = [...customers]
    .sort((a, b) => b.visit_count - a.visit_count)
    .slice(0, 4);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeGuest = radarGuests[selectedIdx] || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="h-full rounded-[32px] bg-white/60 backdrop-blur-2xl border border-white/75 p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col justify-between overflow-hidden relative transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/75"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-[18px] font-bold tracking-tight text-ink">
          Active Regulars
        </h3>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-skyDeep opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-skyDeep" />
          </span>
          Live
        </span>
      </div>

      {/* Concentric Radar Canvas */}
      <div
        className="relative w-full h-[218px] rounded-[28px] overflow-hidden flex items-center justify-center"
        style={{
          background:
            "radial-gradient(circle at center, #FFFFFF 0%, #E7F3FF 52%, #CFE7FF 100%)",
        }}
      >
        {/* Concentric rings */}
        <div className="w-[210px] h-[210px] rounded-full border border-blue-400/25 absolute" />
        <div className="w-[148px] h-[148px] rounded-full border border-blue-500/30 absolute" />
        <div className="w-[86px] h-[86px] rounded-full border border-blue-500/35 bg-blue-400/10 absolute" />

        {/* Subtle rotating radar sweep cone */}
        <div
          className="absolute w-[220px] h-[220px] rounded-full animate-radar-sweep pointer-events-none opacity-45"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(37,99,235,0.28) 0deg, rgba(37,99,235,0) 68deg, transparent 360deg)",
          }}
        />

        {/* Center cafe beacon dot */}
        <div className="relative z-10 w-10 h-10 rounded-full glossy-orb flex items-center justify-center text-white font-display text-xs font-bold border-2 border-white">
          {cafeName.slice(0, 1).toUpperCase()}
        </div>

        {/* Orbiting Regular Avatars */}
        {radarGuests.map((guest, idx) => {
          const slot = RADAR_SLOTS[idx];
          const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
          const isSelected = idx === selectedIdx;
          const initials = guest.full_name
            .trim()
            .split(/\s+/)
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
          const matchScore = Math.min(99, 78 + guest.visit_count * 2);

          return (
            <motion.button
              key={guest.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              style={{ top: slot.top, left: slot.left }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: isSelected ? 1.12 : 1,
                opacity: 1,
                y: [0, idx % 2 === 0 ? -4 : 4, 0],
              }}
              transition={{
                scale: { type: "spring", stiffness: 320, damping: 20 },
                y: { duration: 4 + idx * 0.5, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.4, delay: 0.1 + idx * 0.08 },
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-skyDeep/50"
            >
              <span
                className="rounded-full px-1.5 py-0.5 text-[9.5px] font-bold text-white shadow-sm mb-1"
                style={{ backgroundColor: isSelected ? "#141414" : brandColor }}
              >
                {matchScore}%
              </span>
              <span
                className={`w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold border-2 shadow-md transition-all ${
                  isSelected ? "border-ink ring-4 ring-white/80" : "border-white"
                }`}
                style={{ backgroundColor: tone.bg, color: tone.text }}
              >
                {initials}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Member Detail Strip (Happn bottom profile card — roomy 2-row layout!) */}
      {activeGuest && (
        <motion.div
          key={activeGuest.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3.5 rounded-[22px] bg-white p-3.5 border border-blue-100/80 shadow-sm space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="font-bold text-[13.5px] text-ink truncate" title={activeGuest.full_name}>
                {activeGuest.full_name}
              </p>
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-skyDeep text-white text-[9px] font-bold shrink-0">
                ✓
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F3FF] text-[#1D4ED8] px-2 py-0.5 text-[10.5px] font-bold shrink-0">
              <Sparkles className="w-3 h-3" />
              {activeGuest.visit_count}×
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="text-slate-600 font-mono truncate">
              {formatIndianPhone(activeGuest.phone)}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full bg-blushCream text-ink px-2 py-0.5 text-[11px] font-semibold shrink-0"
              title={`Last visit ${activeGuest.last_visit_date}`}
            >
              {activeGuest.dob.slice(5) === new Date().toISOString().slice(5, 10) ? (
                <CalendarHeart className="w-3 h-3 text-coralPink" />
              ) : (
                <Clock3 className="w-3 h-3 text-terracotta" />
              )}
              {activeGuest.last_visit_date.slice(5)}
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
