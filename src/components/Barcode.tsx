"use client";

import React, { useMemo } from "react";

interface BarcodeProps {
  value: string;
  color?: string;
  height?: number;
  showText?: boolean;
  className?: string;
}

/**
 * Deterministic crisp editorial barcode graphic inspired by artisan bakery cards.
 * Encodes any alphanumeric coupon/member code into realistic variable-width bars.
 */
export function Barcode({
  value,
  color = "#141414",
  height = 44,
  showText = true,
  className = "",
}: BarcodeProps) {
  const { bars, totalWidth } = useMemo(() => {
    const clean = (value || "STAMP-0001").toUpperCase();
    // Guard bars (start)
    const widths: Array<{ x: number; w: number }> = [];
    let x = 0;

    const pushPattern = (pattern: number[]) => {
      pattern.forEach((w, idx) => {
        if (idx % 2 === 0) {
          widths.push({ x, w });
        }
        x += w;
      });
    };

    pushPattern([2, 1.5, 2, 2.5]);

    for (let i = 0; i < clean.length; i++) {
      const code = clean.charCodeAt(i);
      const b1 = 1 + (code % 3);
      const s1 = 1 + ((code >> 1) % 2);
      const b2 = 1 + ((code >> 2) % 3);
      const s2 = 1 + ((code >> 3) % 2);
      const b3 = 1 + ((code >> 4) % 2);
      const s3 = 1.5 + ((code + i) % 2);
      pushPattern([b1, s1, b2, s2, b3, s3]);
    }

    // End guard bars
    pushPattern([2, 1.5, 1.5, 1.5, 2.5]);

    return { bars: widths, totalWidth: x };
  }, [value]);

  const numericDisplay = useMemo(() => {
    const clean = (value || "40181700982").toUpperCase();
    if (/^\d{8,}$/.test(clean)) {
      return `${clean.slice(0, 5)} ${clean.slice(5)}`;
    }
    return clean;
  }, [value]);

  return (
    <div className={`inline-flex flex-col ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`Barcode ${value}`}
        preserveAspectRatio="none"
        style={{ maxHeight: height }}
      >
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={height}
            fill={color}
          />
        ))}
      </svg>
      {showText && (
        <span
          className="mt-1 font-mono text-[10px] tracking-[0.14em] leading-none"
          style={{ color }}
        >
          {numericDisplay}
        </span>
      )}
    </div>
  );
}
