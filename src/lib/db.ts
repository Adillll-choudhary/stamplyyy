import crypto from "crypto";
import fs from "fs";
import path from "path";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";
import type {
  Cafe,
  Coupon,
  CouponWithCustomer,
  Customer,
  DashboardPayload,
  MessageLog,
  MessageLogWithCustomer,
  OfferType,
} from "./types";
import {
  daysAgoISODate,
  daysUntilNextBirthday,
  diffInDays,
  generateCouponCode,
  todayISODate,
} from "./validation";

interface DemoStore {
  cafes: Cafe[];
  customers: Customer[];
  coupons: Coupon[];
  message_logs: MessageLog[];
}

const DEMO_FILE = path.join(process.cwd(), ".data", "demo-store.json");
let memoryStore: DemoStore | null = null;

function uuid(): string {
  return crypto.randomUUID();
}

function addDaysToMonthDay(daysAhead: number): string {
  const today = new Date(`${todayISODate()}T00:00:00Z`);
  today.setUTCDate(today.getUTCDate() + daysAhead);
  const m = String(today.getUTCMonth() + 1).padStart(2, "0");
  const d = String(today.getUTCDate()).padStart(2, "0");
  return `${m}-${d}`;
}

function buildSeedStore(): DemoStore {
  const now = new Date().toISOString();
  const today = todayISODate();
  const currentYear = Number(today.slice(0, 4));
  const bdayToday = addDaysToMonthDay(0);
  const bdayIn2 = addDaysToMonthDay(2);
  const bdayIn5 = addDaysToMonthDay(5);
  const bdayIn6 = addDaysToMonthDay(6);
  const bdayPast = "03-14";

  const cinnacin: Cafe = {
    id: "cafe-cinnacin-001",
    slug: "cinnacin",
    name: "Cinnacin",
    tagline: "IRRESISTIBLY GOLDEN CRUST.",
    style_label: "Artisan Gourmet",
    featured_item: "Laminaire",
    featured_type: "Croissant Loaf",
    brand_color: "#2563EB",
    surface_color: "#EFECE6",
    theme_variant: "bakery-card",
    logo_url: "/images/cinnacin-logo.svg",
    hero_image_url: "/images/cinnacin-pastry.jpg",
    secondary_image_url: "/images/cinnacin-knot.jpg",
    welcome_discount_pct: 15,
    birthday_discount_pct: 25,
    winback_days: 30,
    winback_discount_pct: 20,
    admin_passcode: "1234",
    created_at: now,
    updated_at: now,
  };

  const brew: Cafe = {
    id: "cafe-brew-002",
    slug: "brew",
    name: "BREW",
    tagline: "ESPRESSO HOT AND READY.",
    style_label: "Daily Specialty",
    featured_item: "Red Cup",
    featured_type: "Signature Latte",
    brand_color: "#D9232B",
    surface_color: "#F7F5F2",
    theme_variant: "espresso-clean",
    logo_url: null,
    hero_image_url: "/images/brew-cup.jpg",
    secondary_image_url: null,
    welcome_discount_pct: 10,
    birthday_discount_pct: 20,
    winback_days: 30,
    winback_discount_pct: 15,
    admin_passcode: "1234",
    created_at: now,
    updated_at: now,
  };

  const verdant: Cafe = {
    id: "cafe-verdant-003",
    slug: "verdant",
    name: "Verdant",
    tagline: "Amazing taste of cold brew.",
    style_label: "Botanical Bar",
    featured_item: "Matcha Swirl",
    featured_type: "Iced Cold Brew",
    brand_color: "#0B6B45",
    surface_color: "#FFFFFF",
    theme_variant: "emerald-wave",
    logo_url: null,
    hero_image_url: "/images/verdant-drinks.jpg",
    secondary_image_url: null,
    welcome_discount_pct: 15,
    birthday_discount_pct: 30,
    winback_days: 30,
    winback_discount_pct: 20,
    admin_passcode: "1234",
    created_at: now,
    updated_at: now,
  };

  const customers: Customer[] = [
    // Cinnacin Bakehouse (Mumbai regulars)
    {
      id: "cust-cin-1",
      cafe_id: cinnacin.id,
      full_name: "Ananya Sharma",
      phone: "+919820112233",
      dob: `1996-${bdayToday}`, // Birthday TODAY (matches Rule 1!)
      whatsapp_opt_in: true,
      visit_count: 6,
      last_visit_date: daysAgoISODate(3),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-2",
      cafe_id: cinnacin.id,
      full_name: "Rohan Mehta",
      phone: "+919819445566",
      dob: `1992-${bdayPast}`,
      whatsapp_opt_in: true,
      visit_count: 4,
      last_visit_date: daysAgoISODate(30), // Exactly 30 days ago (matches Rule 2!)
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-3",
      cafe_id: cinnacin.id,
      full_name: "Priya Nair",
      phone: "+919930778899",
      dob: `1998-${bdayIn2}`,
      whatsapp_opt_in: true,
      visit_count: 9,
      last_visit_date: daysAgoISODate(1),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-4",
      cafe_id: cinnacin.id,
      full_name: "Kabir Verma",
      phone: "+919769223344",
      dob: `1994-${bdayIn5}`,
      whatsapp_opt_in: true,
      visit_count: 3,
      last_visit_date: daysAgoISODate(8),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-5",
      cafe_id: cinnacin.id,
      full_name: "Meera Kulkarni",
      phone: "+919821556677",
      dob: "1991-07-19",
      whatsapp_opt_in: true,
      visit_count: 2,
      last_visit_date: daysAgoISODate(30), // Due for 30-day win-back!
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-6",
      cafe_id: cinnacin.id,
      full_name: "Arjun Kapoor",
      phone: "+919833889900",
      dob: "1989-11-04",
      whatsapp_opt_in: true,
      visit_count: 11,
      last_visit_date: today,
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-7",
      cafe_id: cinnacin.id,
      full_name: "Diya Deshmukh",
      phone: "+919845123456",
      dob: `2000-${bdayIn6}`,
      whatsapp_opt_in: true,
      visit_count: 5,
      last_visit_date: daysAgoISODate(12),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-cin-8",
      cafe_id: cinnacin.id,
      full_name: "Vikramaditya Rao",
      phone: "+919900654321",
      dob: "1993-02-28",
      whatsapp_opt_in: false,
      visit_count: 1,
      last_visit_date: daysAgoISODate(41),
      created_at: now,
      updated_at: now,
    },

    // BREW Roasters (Bengaluru)
    {
      id: "cust-brew-1",
      cafe_id: brew.id,
      full_name: "Siddharth Iyer",
      phone: "+919880112233",
      dob: `1995-${bdayToday}`,
      whatsapp_opt_in: true,
      visit_count: 7,
      last_visit_date: daysAgoISODate(2),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-brew-2",
      cafe_id: brew.id,
      full_name: "Nisha Hegde",
      phone: "+919845998877",
      dob: "1997-08-12",
      whatsapp_opt_in: true,
      visit_count: 3,
      last_visit_date: daysAgoISODate(30),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-brew-3",
      cafe_id: brew.id,
      full_name: "Aarav Menon",
      phone: "+919740334455",
      dob: `1993-${bdayIn2}`,
      whatsapp_opt_in: true,
      visit_count: 14,
      last_visit_date: today,
      created_at: now,
      updated_at: now,
    },

    // Verdant Tea & Cold Brew (Delhi NCR)
    {
      id: "cust-ver-1",
      cafe_id: verdant.id,
      full_name: "Tara Malhotra",
      phone: "+919811223344",
      dob: `1999-${bdayToday}`,
      whatsapp_opt_in: true,
      visit_count: 5,
      last_visit_date: daysAgoISODate(4),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-ver-2",
      cafe_id: verdant.id,
      full_name: "Devansh Bhatia",
      phone: "+919818556677",
      dob: "1990-05-21",
      whatsapp_opt_in: true,
      visit_count: 2,
      last_visit_date: daysAgoISODate(30),
      created_at: now,
      updated_at: now,
    },
    {
      id: "cust-ver-3",
      cafe_id: verdant.id,
      full_name: "Sana Qureshi",
      phone: "+919910776655",
      dob: `1996-${bdayIn5}`,
      whatsapp_opt_in: true,
      visit_count: 8,
      last_visit_date: today,
      created_at: now,
      updated_at: now,
    },
  ];

  const coupons: Coupon[] = [
    {
      id: "cpn-cin-1",
      cafe_id: cinnacin.id,
      customer_id: "cust-cin-3",
      code: "CIN-WEL-K8P4M",
      offer_type: "welcome",
      discount_pct: 15,
      status: "active",
      issued_for_visit_date: daysAgoISODate(1),
      issued_year: currentYear,
      expires_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      redeemed_at: null,
      redeemed_by: null,
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "cpn-cin-2",
      cafe_id: cinnacin.id,
      customer_id: "cust-cin-6",
      code: "CIN-BDY-R2X9T",
      offer_type: "birthday",
      discount_pct: 25,
      status: "active",
      issued_for_visit_date: null,
      issued_year: currentYear,
      expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
      redeemed_at: null,
      redeemed_by: null,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: "cpn-cin-3",
      cafe_id: cinnacin.id,
      customer_id: "cust-cin-4",
      code: "CIN-WIN-H5V3N",
      offer_type: "winback",
      discount_pct: 20,
      status: "redeemed",
      issued_for_visit_date: daysAgoISODate(40),
      issued_year: currentYear,
      expires_at: new Date(Date.now() + 5 * 86400000).toISOString(),
      redeemed_at: new Date(Date.now() - 8 * 86400000).toISOString(),
      redeemed_by: "Counter Staff",
      created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
    {
      id: "cpn-brew-1",
      cafe_id: brew.id,
      customer_id: "cust-brew-3",
      code: "BRE-WEL-M4D7Q",
      offer_type: "welcome",
      discount_pct: 10,
      status: "active",
      issued_for_visit_date: today,
      issued_year: currentYear,
      expires_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      redeemed_at: null,
      redeemed_by: null,
      created_at: now,
    },
    {
      id: "cpn-ver-1",
      cafe_id: verdant.id,
      customer_id: "cust-ver-3",
      code: "VER-WEL-Z7W2P",
      offer_type: "welcome",
      discount_pct: 15,
      status: "active",
      issued_for_visit_date: today,
      issued_year: currentYear,
      expires_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      redeemed_at: null,
      redeemed_by: null,
      created_at: now,
    },
  ];

  const message_logs: MessageLog[] = [
    {
      id: "log-cin-1",
      cafe_id: cinnacin.id,
      customer_id: "cust-cin-6",
      coupon_id: "cpn-cin-2",
      campaign_type: "birthday",
      template_name: "cafe_birthday_offer",
      phone: "+919833889900",
      status: "dry_run",
      provider_message_id: "dry_seed_bdy_01",
      error_message: null,
      payload_preview: {
        mode: "DRY_RUN=true",
        parameters: ["Arjun", "Cinnacin", "25%", "CIN-BDY-R2X9T"],
      },
      reference_visit_date: null,
      reference_year: currentYear,
      sent_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: "log-cin-2",
      cafe_id: cinnacin.id,
      customer_id: "cust-cin-4",
      coupon_id: "cpn-cin-3",
      campaign_type: "winback",
      template_name: "cafe_winback_offer",
      phone: "+919769223344",
      status: "sent",
      provider_message_id: "wamid.HBgMOTE5NzY5MjIzMzQ0",
      error_message: null,
      payload_preview: {
        mode: "LIVE",
        parameters: ["Kabir", "Cinnacin", "20%", "CIN-WIN-H5V3N"],
      },
      reference_visit_date: daysAgoISODate(40),
      reference_year: currentYear,
      sent_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
  ];

  return {
    cafes: [cinnacin, brew, verdant],
    customers,
    coupons,
    message_logs,
  };
}

function readDemoStore(): DemoStore {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DEMO_FILE)) {
      const raw = fs.readFileSync(DEMO_FILE, "utf8");
      const parsed = JSON.parse(raw) as DemoStore;
      if (Array.isArray(parsed.cafes) && parsed.cafes.length > 0) {
        memoryStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed
  }
  const seed = buildSeedStore();
  memoryStore = seed;
  writeDemoStore(seed);
  return seed;
}

function writeDemoStore(store: DemoStore): void {
  memoryStore = store;
  try {
    const dir = path.dirname(DEMO_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DEMO_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem errors (keeps in-memory state)
  }
}

export function getDataMode(): "supabase" | "demo" {
  return isSupabaseConfigured() ? "supabase" : "demo";
}

export function sanitizeCafe(cafe: Cafe): Omit<Cafe, "admin_passcode"> {
  const { admin_passcode: _ignored, ...rest } = cafe;
  return rest;
}

export async function listCafes(): Promise<Array<Omit<Cafe, "admin_passcode">>> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.from("cafes").select("*").order("created_at", { ascending: true });
    if (error) throw error;
    return (data as Cafe[]).map(sanitizeCafe);
  }
  return readDemoStore().cafes.map(sanitizeCafe);
}

export async function getCafeBySlug(slug: string, includeSecret = false): Promise<Cafe | null> {
  const normalized = slug.toLowerCase().trim();
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.from("cafes").select("*").eq("slug", normalized).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return includeSecret ? (data as Cafe) : (sanitizeCafe(data as Cafe) as Cafe);
  }
  const cafe = readDemoStore().cafes.find((c) => c.slug === normalized) ?? null;
  if (!cafe) return null;
  return includeSecret ? cafe : (sanitizeCafe(cafe) as Cafe);
}

export async function updateCafeSettings(
  slug: string,
  updates: Partial<
    Pick<
      Cafe,
      | "name"
      | "tagline"
      | "style_label"
      | "featured_item"
      | "featured_type"
      | "brand_color"
      | "surface_color"
      | "theme_variant"
      | "logo_url"
      | "welcome_discount_pct"
      | "birthday_discount_pct"
      | "winback_days"
      | "winback_discount_pct"
    >
  >
): Promise<Omit<Cafe, "admin_passcode"> | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("cafes")
      .update(updates)
      .eq("slug", slug.toLowerCase().trim())
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? sanitizeCafe(data as Cafe) : null;
  }

  const store = readDemoStore();
  const idx = store.cafes.findIndex((c) => c.slug === slug.toLowerCase().trim());
  if (idx === -1) return null;
  store.cafes[idx] = {
    ...store.cafes[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  writeDemoStore(store);
  return sanitizeCafe(store.cafes[idx]);
}

export interface CheckinResult {
  customer: Customer;
  coupon: Coupon;
  is_returning: boolean;
  cafe: Omit<Cafe, "admin_passcode">;
}

export async function recordCustomerCheckin(
  cafeSlug: string,
  input: { full_name: string; phone: string; dob: string; whatsapp_opt_in: boolean }
): Promise<CheckinResult> {
  const cafe = await getCafeBySlug(cafeSlug);
  if (!cafe) {
    throw new Error("Cafe not found");
  }

  const today = todayISODate();
  const currentYear = Number(today.slice(0, 4));
  const code = generateCouponCode("WEL", cafe.slug);
  const expiresAt = new Date(Date.now() + 14 * 86400000).toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("customers")
      .select("*")
      .eq("cafe_id", cafe.id)
      .eq("phone", input.phone)
      .maybeSingle();

    let customer: Customer;
    let isReturning = false;

    if (existing) {
      isReturning = true;
      const { data: updated, error: updErr } = await sb
        .from("customers")
        .update({
          full_name: input.full_name,
          dob: input.dob,
          whatsapp_opt_in: input.whatsapp_opt_in,
          last_visit_date: today,
          visit_count: (existing as Customer).visit_count + 1,
        })
        .eq("id", existing.id)
        .select("*")
        .single();
      if (updErr) throw updErr;
      customer = updated as Customer;
    } else {
      const { data: created, error: insErr } = await sb
        .from("customers")
        .insert({
          cafe_id: cafe.id,
          full_name: input.full_name,
          phone: input.phone,
          dob: input.dob,
          whatsapp_opt_in: input.whatsapp_opt_in,
          visit_count: 1,
          last_visit_date: today,
        })
        .select("*")
        .single();
      if (insErr) throw insErr;
      customer = created as Customer;
    }

    const { data: coupon, error: cpnErr } = await sb
      .from("coupons")
      .insert({
        cafe_id: cafe.id,
        customer_id: customer.id,
        code,
        offer_type: "welcome" satisfies OfferType,
        discount_pct: cafe.welcome_discount_pct,
        status: "active",
        issued_for_visit_date: today,
        issued_year: currentYear,
        expires_at: expiresAt,
      })
      .select("*")
      .single();
    if (cpnErr) throw cpnErr;

    return {
      customer,
      coupon: coupon as Coupon,
      is_returning: isReturning,
      cafe: sanitizeCafe(cafe),
    };
  }

  // Demo JSON store mode
  const store = readDemoStore();
  const now = new Date().toISOString();
  const existingIdx = store.customers.findIndex(
    (c) => c.cafe_id === cafe.id && c.phone === input.phone
  );

  let customer: Customer;
  let isReturning = false;

  if (existingIdx !== -1) {
    isReturning = true;
    const prev = store.customers[existingIdx];
    customer = {
      ...prev,
      full_name: input.full_name,
      dob: input.dob,
      whatsapp_opt_in: input.whatsapp_opt_in,
      last_visit_date: today,
      visit_count: prev.visit_count + 1,
      updated_at: now,
    };
    store.customers[existingIdx] = customer;
  } else {
    customer = {
      id: uuid(),
      cafe_id: cafe.id,
      full_name: input.full_name,
      phone: input.phone,
      dob: input.dob,
      whatsapp_opt_in: input.whatsapp_opt_in,
      visit_count: 1,
      last_visit_date: today,
      created_at: now,
      updated_at: now,
    };
    store.customers.unshift(customer);
  }

  const coupon: Coupon = {
    id: uuid(),
    cafe_id: cafe.id,
    customer_id: customer.id,
    code,
    offer_type: "welcome",
    discount_pct: cafe.welcome_discount_pct,
    status: "active",
    issued_for_visit_date: today,
    issued_year: currentYear,
    expires_at: expiresAt,
    redeemed_at: null,
    redeemed_by: null,
    created_at: now,
  };
  store.coupons.unshift(coupon);
  writeDemoStore(store);

  return {
    customer,
    coupon,
    is_returning: isReturning,
    cafe: sanitizeCafe(cafe),
  };
}

export async function getDashboardData(cafeSlug: string): Promise<DashboardPayload | null> {
  const cafe = await getCafeBySlug(cafeSlug);
  if (!cafe) return null;

  let customers: Customer[] = [];
  let coupons: Coupon[] = [];
  let logs: MessageLog[] = [];

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const [custRes, cpnRes, logRes] = await Promise.all([
      sb.from("customers").select("*").eq("cafe_id", cafe.id).order("last_visit_date", { ascending: false }),
      sb.from("coupons").select("*").eq("cafe_id", cafe.id).order("created_at", { ascending: false }),
      sb.from("message_logs").select("*").eq("cafe_id", cafe.id).order("sent_at", { ascending: false }),
    ]);
    if (custRes.error) throw custRes.error;
    if (cpnRes.error) throw cpnRes.error;
    if (logRes.error) throw logRes.error;
    customers = (custRes.data ?? []) as Customer[];
    coupons = (cpnRes.data ?? []) as Coupon[];
    logs = (logRes.data ?? []) as MessageLog[];
  } else {
    const store = readDemoStore();
    customers = store.customers
      .filter((c) => c.cafe_id === cafe.id)
      .sort((a, b) => b.last_visit_date.localeCompare(a.last_visit_date));
    coupons = store.coupons
      .filter((c) => c.cafe_id === cafe.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    logs = store.message_logs
      .filter((l) => l.cafe_id === cafe.id)
      .sort((a, b) => b.sent_at.localeCompare(a.sent_at));
  }

  const custMap = new Map(customers.map((c) => [c.id, c]));
  const cpnMap = new Map(coupons.map((c) => [c.id, c]));

  const today = todayISODate();
  const currentMonth = today.slice(0, 7);

  const visitsThisMonth = customers
    .filter((c) => c.last_visit_date.startsWith(currentMonth))
    .reduce((sum, c) => sum + Math.max(1, c.visit_count > 1 ? 1 : 1), 0);

  const upcomingBirthdays7d = customers.filter(
    (c) => daysUntilNextBirthday(c.dob, today) <= 7
  ).length;

  const dueForWinback = customers.filter(
    (c) => c.whatsapp_opt_in && diffInDays(c.last_visit_date, today) >= cafe.winback_days
  ).length;

  const messagesSent = logs.filter((l) => l.status === "sent" || l.status === "dry_run").length;
  const activeCoupons = coupons.filter((c) => c.status === "active").length;
  const redeemedCoupons = coupons.filter((c) => c.status === "redeemed").length;

  const couponsWithCustomer: CouponWithCustomer[] = coupons.map((c) => {
    const owner = custMap.get(c.customer_id);
    return {
      ...c,
      customer_name: owner?.full_name ?? "Guest",
      customer_phone: owner?.phone ?? "",
    };
  });

  const logsWithCustomer: MessageLogWithCustomer[] = logs.map((l) => {
    const owner = custMap.get(l.customer_id);
    const cpn = l.coupon_id ? cpnMap.get(l.coupon_id) : null;
    return {
      ...l,
      customer_name: owner?.full_name ?? "Guest",
      coupon_code: cpn?.code ?? null,
    };
  });

  return {
    mode: getDataMode(),
    cafe: sanitizeCafe(cafe),
    stats: {
      total_customers: customers.length,
      visits_this_month: visitsThisMonth,
      upcoming_birthdays_7d: upcomingBirthdays7d,
      due_for_winback: dueForWinback,
      messages_sent: messagesSent,
      active_coupons: activeCoupons,
      redeemed_coupons: redeemedCoupons,
    },
    customers,
    coupons: couponsWithCustomer,
    message_logs: logsWithCustomer,
  };
}

export async function findCouponsByQuery(
  cafeSlug: string,
  query: string
): Promise<CouponWithCustomer[]> {
  const data = await getDashboardData(cafeSlug);
  if (!data) return [];
  const q = query.trim().toLowerCase();
  const digits = query.replace(/\D/g, "");
  if (!q) return [];

  return data.coupons.filter((c) => {
    const codeMatch = c.code.toLowerCase() === q || c.code.toLowerCase().includes(q);
    const phoneDigits = c.customer_phone.replace(/\D/g, "");
    const phoneMatch = digits.length >= 6 && phoneDigits.endsWith(digits.slice(-10));
    return codeMatch || phoneMatch;
  });
}

export async function redeemCouponByCode(
  cafeSlug: string,
  couponCode: string,
  redeemedBy = "Cafe Staff"
): Promise<{ coupon?: CouponWithCustomer; error?: string; status: number }> {
  const cafe = await getCafeBySlug(cafeSlug);
  if (!cafe) return { error: "Cafe not found", status: 404 };

  const code = couponCode.trim().toUpperCase();
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: existing, error: fetchErr } = await sb
      .from("coupons")
      .select("*")
      .eq("cafe_id", cafe.id)
      .eq("code", code)
      .maybeSingle();
    if (fetchErr) throw fetchErr;
    if (!existing) return { error: `Coupon code "${code}" not found for ${cafe.name}.`, status: 404 };

    const cpn = existing as Coupon;
    if (cpn.status === "redeemed") {
      return { error: `Coupon "${code}" was already redeemed and cannot be reused.`, status: 409 };
    }
    if (cpn.status === "expired") {
      return { error: `Coupon "${code}" has expired.`, status: 409 };
    }

    const { data: updated, error: updErr } = await sb
      .from("coupons")
      .update({
        status: "redeemed",
        redeemed_at: now,
        redeemed_by: redeemedBy,
      })
      .eq("id", cpn.id)
      .eq("status", "active")
      .select("*")
      .maybeSingle();
    if (updErr) throw updErr;
    if (!updated) return { error: `Coupon "${code}" was already redeemed.`, status: 409 };

    const { data: owner } = await sb
      .from("customers")
      .select("full_name, phone")
      .eq("id", cpn.customer_id)
      .maybeSingle();

    return {
      status: 200,
      coupon: {
        ...(updated as Coupon),
        customer_name: owner?.full_name ?? "Guest",
        customer_phone: owner?.phone ?? "",
      },
    };
  }

  // Demo JSON store mode
  const store = readDemoStore();
  const idx = store.coupons.findIndex((c) => c.cafe_id === cafe.id && c.code.toUpperCase() === code);
  if (idx === -1) {
    return { error: `Coupon code "${code}" not found for ${cafe.name}.`, status: 404 };
  }
  const cpn = store.coupons[idx];
  if (cpn.status === "redeemed") {
    return {
      error: `Coupon "${code}" was already redeemed on ${cpn.redeemed_at?.slice(0, 10) ?? "an earlier date"} and cannot be reused.`,
      status: 409,
    };
  }
  if (cpn.status === "expired") {
    return { error: `Coupon "${code}" has expired.`, status: 409 };
  }

  store.coupons[idx] = {
    ...cpn,
    status: "redeemed",
    redeemed_at: now,
    redeemed_by: redeemedBy,
  };
  writeDemoStore(store);

  const owner = store.customers.find((c) => c.id === cpn.customer_id);
  return {
    status: 200,
    coupon: {
      ...store.coupons[idx],
      customer_name: owner?.full_name ?? "Guest",
      customer_phone: owner?.phone ?? "",
    },
  };
}

/**
 * Low-level helpers for the automated daily cron trigger (/api/cron/send-offers)
 */
export async function getAllCafesForCron(): Promise<Cafe[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.from("cafes").select("*");
    if (error) throw error;
    return (data ?? []) as Cafe[];
  }
  return readDemoStore().cafes;
}

export async function getOptedInCustomers(cafeId: string): Promise<Customer[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("customers")
      .select("*")
      .eq("cafe_id", cafeId)
      .eq("whatsapp_opt_in", true);
    if (error) throw error;
    return (data ?? []) as Customer[];
  }
  return readDemoStore().customers.filter((c) => c.cafe_id === cafeId && c.whatsapp_opt_in);
}

export async function hasReceivedCampaign(
  customerId: string,
  campaignType: "birthday" | "winback",
  reference: { year?: number; visitDate?: string }
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let query = sb
      .from("message_logs")
      .select("id")
      .eq("customer_id", customerId)
      .eq("campaign_type", campaignType)
      .in("status", ["sent", "dry_run"]);

    if (campaignType === "birthday" && reference.year !== undefined) {
      query = query.eq("reference_year", reference.year);
    } else if (campaignType === "winback" && reference.visitDate) {
      query = query.eq("reference_visit_date", reference.visitDate);
    }

    const { data } = await query.limit(1);
    return Boolean(data && data.length > 0);
  }

  return readDemoStore().message_logs.some((log) => {
    if (log.customer_id !== customerId || log.campaign_type !== campaignType) return false;
    if (log.status !== "sent" && log.status !== "dry_run") return false;
    if (campaignType === "birthday") return log.reference_year === reference.year;
    return log.reference_visit_date === reference.visitDate;
  });
}

export async function createCampaignCoupon(params: {
  cafeId: string;
  cafeSlug: string;
  customerId: string;
  offerType: "birthday" | "winback";
  discountPct: number;
  issuedYear: number;
  issuedForVisitDate: string | null;
}): Promise<Coupon> {
  const prefix = params.offerType === "birthday" ? "BDY" : "WIN";
  const code = generateCouponCode(prefix, params.cafeSlug);
  const expiresAt = new Date(Date.now() + 10 * 86400000).toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("coupons")
      .insert({
        cafe_id: params.cafeId,
        customer_id: params.customerId,
        code,
        offer_type: params.offerType,
        discount_pct: params.discountPct,
        status: "active",
        issued_year: params.issuedYear,
        issued_for_visit_date: params.issuedForVisitDate,
        expires_at: expiresAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return data as Coupon;
  }

  const store = readDemoStore();
  const coupon: Coupon = {
    id: uuid(),
    cafe_id: params.cafeId,
    customer_id: params.customerId,
    code,
    offer_type: params.offerType,
    discount_pct: params.discountPct,
    status: "active",
    issued_year: params.issuedYear,
    issued_for_visit_date: params.issuedForVisitDate,
    expires_at: expiresAt,
    redeemed_at: null,
    redeemed_by: null,
    created_at: new Date().toISOString(),
  };
  store.coupons.unshift(coupon);
  writeDemoStore(store);
  return coupon;
}

export async function insertMessageLog(entry: Omit<MessageLog, "id" | "sent_at">): Promise<MessageLog> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("message_logs")
      .insert(entry)
      .select("*")
      .single();
    if (error) throw error;
    return data as MessageLog;
  }

  const store = readDemoStore();
  const log: MessageLog = {
    id: uuid(),
    ...entry,
    sent_at: new Date().toISOString(),
  };
  store.message_logs.unshift(log);
  writeDemoStore(store);
  return log;
}
