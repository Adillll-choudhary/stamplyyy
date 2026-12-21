"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { SiteFooter } from "./SiteFooter";
import { getCafeProfile } from "@/lib/cafe-meta";
import type { Cafe } from "@/lib/types";
import { getContrastText } from "@/lib/validation";

interface AdminLoginProps {
  cafe: Omit<Cafe, "admin_passcode">;
}

export function AdminLogin({ cafe }: AdminLoginProps) {
  const router = useRouter();
  const profile = getCafeProfile(cafe.slug);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cafeSlug: cafe.slug, passcode }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Invalid passcode.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sky-aura-backdrop">
      <div className="w-full max-w-[404px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-600 hover:text-ink mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Stamply
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[34px] bg-white/95 p-7 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.16)] border border-white/80"
        >
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-soft overflow-hidden shrink-0"
              style={{
                backgroundColor: cafe.logo_url ? "transparent" : cafe.brand_color,
                color: getContrastText(cafe.brand_color),
              }}
            >
              {cafe.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cafe.logo_url}
                  alt={`${cafe.name} logo`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShieldCheck className="w-6 h-6" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                {profile.neighborhood}
              </p>
              <h1 className="text-[22px] font-bold tracking-tight text-ink leading-tight">
                {cafe.name} Dashboard
              </h1>
            </div>
          </div>

          <p className="text-[13.5px] text-slate-600 leading-relaxed mb-5">
            Sign in with your store passcode to manage loyalty guests, redeem
            coupons, and oversee automated WhatsApp campaigns.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-blush border border-coralPink/30 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="passcode"
                className="block text-[11.5px] font-bold uppercase tracking-[0.08em] text-slate-600 mb-1.5"
              >
                Staff Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="passcode"
                  type="password"
                  required
                  placeholder="Enter staff passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 py-3 text-[15px] font-mono text-ink focus:bg-white focus:border-ink transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full py-3.5 px-6 text-[14px] font-bold transition-all shadow-pill hover:-translate-y-0.5 disabled:opacity-60"
              style={{
                backgroundColor: cafe.brand_color,
                color: getContrastText(cafe.brand_color),
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </motion.div>

        <SiteFooter className="mt-5 border-t-0 py-2" />
      </div>
    </div>
  );
}
