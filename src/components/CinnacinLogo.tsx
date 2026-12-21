"use client";

import React from "react";
import { motion } from "framer-motion";

interface CinnacinLogoMarkProps {
  size?: number;
  variant?: "cobalt" | "cream";
  animated?: boolean;
  className?: string;
}

/**
 * Hand-crafted Cinnacin geometric cinnamon-swirl "C" monogram emblem.
 * Sharp at any size — cards, QR check-in, admin header, and print exports.
 */
export function CinnacinLogoMark({
  size = 44,
  variant = "cobalt",
  animated = true,
  className = "",
}: CinnacinLogoMarkProps) {
  const isCream = variant === "cream";
  const bg = isCream ? "#FAF6EE" : "#2563EB";
  const outer = isCream ? "#2563EB" : "#FAF6EE";
  const inner = isCream ? "#D98A1C" : "#F8B84E";
  const rim = isCream ? "#2563EB" : "#FAF6EE";
  const dot = isCream ? "#2563EB" : "#FAF6EE";

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="Cinnacin emblem"
      className={`shrink-0 ${className}`}
      whileHover={animated ? { rotate: -10, scale: 1.08 } : undefined}
      transition={{ type: "spring", stiffness: 320, damping: 18 }}
    >
      <rect x="8" y="8" width="240" height="240" rx="64" fill={bg} />
      <rect
        x="22"
        y="22"
        width="212"
        height="212"
        rx="52"
        stroke={rim}
        strokeOpacity={isCream ? 0.18 : 0.24}
        strokeWidth="2.5"
        strokeDasharray="8 7"
      />
      <path
        d="M174 82 C158 64, 132 58, 108 66 C76 76, 58 106, 62 138 C66 172, 95 196, 130 196 C158 196, 181 180, 190 156"
        stroke={outer}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M159 102 C148 91, 129 88, 114 95 C97 103, 90 122, 95 140 C100 158, 118 168, 136 164 C150 161, 160 150, 161 137 C162 126, 154 117, 144 117 C134 117, 127 125, 129 134"
        stroke={inner}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx="131" cy="133" r="6" fill={dot} />
      <path
        d="M196 74 L199 84 L209 87 L199 90 L196 100 L193 90 L183 87 L193 84 Z"
        fill={inner}
      />
    </motion.svg>
  );
}

/**
 * Full Cinnacin Horizontal Lockup (emblem + expressive script wordmark + descriptor).
 */
export function CinnacinLogoLockup({
  variant = "cobalt",
  size = "md",
}: {
  variant?: "cobalt" | "cream";
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? 36 : size === "lg" ? 56 : 44;
  const wordSize = size === "sm" ? "text-[26px]" : size === "lg" ? "text-[44px]" : "text-[34px]";
  const textColor = variant === "cream" ? "#FFFFFF" : "#141414";
  const subColor = variant === "cream" ? "rgba(255,255,255,0.75)" : "rgba(20,20,20,0.52)";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <CinnacinLogoMark size={iconSize} variant={variant} />
      <div className="leading-none text-left">
        <span
          className={`font-script font-bold block leading-[0.82] ${wordSize}`}
          style={{ color: textColor }}
        >
          Cinnacin
        </span>
        <span
          className="text-[8.5px] font-bold uppercase tracking-[0.24em] block mt-1"
          style={{ color: subColor }}
        >
          Bakehouse · Est. 24
        </span>
      </div>
    </div>
  );
}
