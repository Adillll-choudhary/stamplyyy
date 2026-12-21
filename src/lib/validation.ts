import { z } from "zod";

/**
 * Normalizes Indian phone input to strict E.164 format: +91XXXXXXXXXX
 * Accepts: "9876543210", "+91 98765 43210", "09876543210", "919876543210"
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let national = digits;

  if (digits.length === 12 && digits.startsWith("91")) {
    national = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    national = digits.slice(1);
  }

  if (national.length !== 10 || !/^[6-9]\d{9}$/.test(national)) {
    return null;
  }

  return `+91${national}`;
}

export function formatIndianPhone(e164: string): string {
  const digits = e164.replace(/\D/g, "");
  const national = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (national.length === 10) {
    return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
  }
  return e164;
}

export const checkinSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .transform((val) => normalizeIndianPhone(val) ?? "")
    .refine((val) => val.length === 13 && /^\+91[6-9]\d{9}$/.test(val), {
      message: "Enter a valid 10-digit Indian WhatsApp number (+91)",
    }),
  dob_day: z.coerce.number().int().min(1).max(31),
  dob_month: z.coerce.number().int().min(1).max(12),
  dob_year: z.coerce.number().int().min(1930).max(new Date().getFullYear() - 10),
  whatsapp_opt_in: z.literal(true, {
    errorMap: () => ({
      message: "Please opt in to receive birthday & cafe offers on WhatsApp",
    }),
  }),
}).refine(
  (data) => {
    const dt = new Date(Date.UTC(data.dob_year, data.dob_month - 1, data.dob_day));
    return (
      dt.getUTCFullYear() === data.dob_year &&
      dt.getUTCMonth() === data.dob_month - 1 &&
      dt.getUTCDate() === data.dob_day
    );
  },
  {
    message: "Please select a valid date of birth",
    path: ["dob_day"],
  }
);

export const updateCafeSchema = z.object({
  name: z.string().trim().min(2).max(60),
  tagline: z.string().trim().min(2).max(90).optional(),
  style_label: z.string().trim().min(2).max(40).optional(),
  featured_item: z.string().trim().min(2).max(40).optional(),
  featured_type: z.string().trim().min(2).max(40).optional(),
  brand_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color like #2563EB"),
  surface_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color like #EFECE6")
    .optional(),
  theme_variant: z.enum(["bakery-card", "espresso-clean", "emerald-wave"]).optional(),
  logo_url: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Logo URL must start with https://, http://, or /"
    )
    .nullable()
    .optional(),
  welcome_discount_pct: z.coerce.number().int().min(1).max(90).optional(),
  birthday_discount_pct: z.coerce.number().int().min(1).max(90),
  winback_days: z.coerce.number().int().min(1).max(365),
  winback_discount_pct: z.coerce.number().int().min(1).max(90),
});

export function todayISODate(): string {
  // Use IST (Asia/Kolkata, UTC+5:30) so Indian cafe check-ins & birthdays align cleanly
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

export function daysAgoISODate(days: number): string {
  const today = new Date(`${todayISODate()}T00:00:00Z`);
  today.setUTCDate(today.getUTCDate() - days);
  return today.toISOString().slice(0, 10);
}

export function diffInDays(fromISO: string, toISO: string): number {
  const from = new Date(`${fromISO.slice(0, 10)}T00:00:00Z`).getTime();
  const to = new Date(`${toISO.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function daysUntilNextBirthday(dobISO: string, referenceISO = todayISODate()): number {
  const [, dobM, dobD] = dobISO.slice(0, 10).split("-").map(Number);
  const [refY, refM, refD] = referenceISO.slice(0, 10).split("-").map(Number);
  const ref = Date.UTC(refY, refM - 1, refD);
  let nextBday = Date.UTC(refY, dobM - 1, dobD);
  if (nextBday < ref) {
    nextBday = Date.UTC(refY + 1, dobM - 1, dobD);
  }
  return Math.round((nextBday - ref) / (1000 * 60 * 60 * 24));
}

export function isBirthdayToday(dobISO: string, referenceISO = todayISODate()): boolean {
  return dobISO.slice(5, 10) === referenceISO.slice(5, 10);
}

export function generateCouponCode(prefix: string, cafeSlug: string): string {
  const slugTag = cafeSlug.replace(/[^a-zA-Z0-9]/g, "").slice(0, 3).toUpperCase() || "CAF";
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${slugTag}-${prefix}-${suffix}`;
}

export function getContrastText(hexColor: string): string {
  const hex = hexColor.replace("#", "");
  if (hex.length !== 6) return "#FFFFFF";
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#141414" : "#FFFFFF";
}

export function csvEscape(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
