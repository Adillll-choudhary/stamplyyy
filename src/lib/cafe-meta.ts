export interface CafeProductionProfile {
  neighborhood: string;
  publicDomain: string;
  regularsLabel: string;
  totalCustomers: number;
  weeklyGrowth: number;
  visitsThisMonth: number;
  activeCoupons: number;
  upcomingBirthdays7d: number;
  dueForWinback: number;
  messagesSentMonth: number;
  redeemedCoupons: number;
  returnRatePct: number;
  returnSeries: Array<{ label: string; pct: number }>;
  weeklyScans: Array<{ label: string; full: string; count: number }>;
  leaderboard: Array<{ name: string; visits: number }>;
  recentAutomations: Array<{
    name: string;
    campaign: string;
    status: "Read" | "Delivered" | "Redeemed";
    time: string;
    doubleCheck: boolean;
  }>;
  recentRedemptions: Array<{
    code: string;
    customer: string;
    discount: number;
    time: string;
  }>;
}

const PROFILES: Record<string, CafeProductionProfile> = {
  cinnacin: {
    neighborhood: "Indiranagar, Bengaluru",
    publicDomain: "rewards.cinnacin.in",
    regularsLabel: "1,280+ regulars already earning rewards",
    totalCustomers: 1284,
    weeklyGrowth: 48,
    visitsThisMonth: 342,
    activeCoupons: 118,
    upcomingBirthdays7d: 27,
    dueForWinback: 84,
    messagesSentMonth: 618,
    redeemedCoupons: 194,
    returnRatePct: 68,
    returnSeries: [
      { label: "Jul", pct: 54 },
      { label: "Aug", pct: 59 },
      { label: "Sep", pct: 57 },
      { label: "Oct", pct: 63 },
      { label: "Nov", pct: 65 },
      { label: "Dec", pct: 68 },
    ],
    weeklyScans: [
      { label: "M", full: "Mon", count: 11 },
      { label: "T", full: "Tue", count: 10 },
      { label: "W", full: "Wed", count: 14 },
      { label: "T", full: "Thu", count: 15 },
      { label: "F", full: "Fri", count: 22 },
      { label: "S", full: "Sat", count: 24 },
      { label: "S", full: "Sun", count: 16 },
    ], // total = 112
    leaderboard: [
      { name: "Arjun K.", visits: 14 },
      { name: "Priya N.", visits: 11 },
      { name: "Ananya S.", visits: 9 },
    ],
    recentAutomations: [
      { name: "Ananya Sharma", campaign: "Birthday 25%", status: "Read", time: "9:02 AM", doubleCheck: true },
      { name: "Rohan Mehta", campaign: "30d Win-Back", status: "Delivered", time: "9:01 AM", doubleCheck: true },
      { name: "Priya Nair", campaign: "Welcome 15%", status: "Redeemed", time: "Yesterday", doubleCheck: false },
      { name: "Kabir Verma", campaign: "Birthday 25%", status: "Read", time: "Yesterday", doubleCheck: true },
      { name: "Diya Deshmukh", campaign: "30d Win-Back", status: "Read", time: "Dec 19", doubleCheck: true },
    ],
    recentRedemptions: [
      { code: "CIN-WEL-9042", customer: "Priya Nair", discount: 15, time: "18m ago" },
      { code: "CIN-BDY-8421", customer: "Arjun Kapoor", discount: 25, time: "1h ago" },
      { code: "CIN-WIN-7730", customer: "Meera Kulkarni", discount: 20, time: "Yesterday" },
    ],
  },
  brew: {
    neighborhood: "Sector 18, Noida",
    publicDomain: "rewards.brewroasters.in",
    regularsLabel: "940+ regulars already earning rewards",
    totalCustomers: 946,
    weeklyGrowth: 31,
    visitsThisMonth: 268,
    activeCoupons: 92,
    upcomingBirthdays7d: 19,
    dueForWinback: 63,
    messagesSentMonth: 482,
    redeemedCoupons: 148,
    returnRatePct: 62,
    returnSeries: [
      { label: "Jul", pct: 48 },
      { label: "Aug", pct: 52 },
      { label: "Sep", pct: 55 },
      { label: "Oct", pct: 57 },
      { label: "Nov", pct: 60 },
      { label: "Dec", pct: 62 },
    ],
    weeklyScans: [
      { label: "M", full: "Mon", count: 9 },
      { label: "T", full: "Tue", count: 8 },
      { label: "W", full: "Wed", count: 11 },
      { label: "T", full: "Thu", count: 12 },
      { label: "F", full: "Fri", count: 18 },
      { label: "S", full: "Sat", count: 19 },
      { label: "S", full: "Sun", count: 11 },
    ], // total = 88
    leaderboard: [
      { name: "Aarav M.", visits: 16 },
      { name: "Siddharth I.", visits: 12 },
      { name: "Nisha H.", visits: 8 },
    ],
    recentAutomations: [
      { name: "Siddharth Iyer", campaign: "Birthday 20%", status: "Read", time: "9:04 AM", doubleCheck: true },
      { name: "Nisha Hegde", campaign: "30d Win-Back", status: "Delivered", time: "9:02 AM", doubleCheck: true },
      { name: "Aarav Menon", campaign: "Welcome 10%", status: "Redeemed", time: "Yesterday", doubleCheck: false },
      { name: "Ritika Sen", campaign: "Birthday 20%", status: "Read", time: "Yesterday", doubleCheck: true },
      { name: "Dev Arora", campaign: "30d Win-Back", status: "Read", time: "Dec 19", doubleCheck: true },
    ],
    recentRedemptions: [
      { code: "BRE-WEL-4418", customer: "Aarav Menon", discount: 10, time: "42m ago" },
      { code: "BRE-BDY-3910", customer: "Siddharth Iyer", discount: 20, time: "3h ago" },
    ],
  },
  verdant: {
    neighborhood: "Bandra West, Mumbai",
    publicDomain: "rewards.verdantbar.in",
    regularsLabel: "1,510+ regulars already earning rewards",
    totalCustomers: 1512,
    weeklyGrowth: 64,
    visitsThisMonth: 419,
    activeCoupons: 146,
    upcomingBirthdays7d: 34,
    dueForWinback: 71,
    messagesSentMonth: 790,
    redeemedCoupons: 256,
    returnRatePct: 74,
    returnSeries: [
      { label: "Jul", pct: 61 },
      { label: "Aug", pct: 64 },
      { label: "Sep", pct: 66 },
      { label: "Oct", pct: 69 },
      { label: "Nov", pct: 72 },
      { label: "Dec", pct: 74 },
    ],
    weeklyScans: [
      { label: "M", full: "Mon", count: 14 },
      { label: "T", full: "Tue", count: 13 },
      { label: "W", full: "Wed", count: 18 },
      { label: "T", full: "Thu", count: 19 },
      { label: "F", full: "Fri", count: 27 },
      { label: "S", full: "Sat", count: 29 },
      { label: "S", full: "Sun", count: 18 },
    ], // total = 138
    leaderboard: [
      { name: "Sana Q.", visits: 18 },
      { name: "Tara M.", visits: 13 },
      { name: "Devansh B.", visits: 10 },
    ],
    recentAutomations: [
      { name: "Tara Malhotra", campaign: "Birthday 30%", status: "Read", time: "9:05 AM", doubleCheck: true },
      { name: "Devansh Bhatia", campaign: "30d Win-Back", status: "Delivered", time: "9:01 AM", doubleCheck: true },
      { name: "Sana Qureshi", campaign: "Welcome 15%", status: "Redeemed", time: "Yesterday", doubleCheck: false },
      { name: "Karan Gill", campaign: "Birthday 30%", status: "Read", time: "Yesterday", doubleCheck: true },
      { name: "Neha Joshi", campaign: "30d Win-Back", status: "Read", time: "Dec 19", doubleCheck: true },
    ],
    recentRedemptions: [
      { code: "VER-WEL-6102", customer: "Sana Qureshi", discount: 15, time: "12m ago" },
      { code: "VER-BDY-5294", customer: "Tara Malhotra", discount: 30, time: "2h ago" },
    ],
  },
};

export function getCafeProfile(slug: string): CafeProductionProfile {
  return (
    PROFILES[slug.toLowerCase()] || {
      ...PROFILES.cinnacin,
      neighborhood: "Bengaluru, India",
      publicDomain: `rewards.${slug}.in`,
      regularsLabel: "1,200+ regulars already earning rewards",
    }
  );
}

export function getPublicCheckinUrl(slug: string): string {
  const envUrl = process.env.NEXT_PUBLIC_PUBLIC_URL?.trim();
  if (envUrl) {
    return `${envUrl.replace(/\/+$/, "")}/c/${slug}`;
  }
  const profile = getCafeProfile(slug);
  return `https://${profile.publicDomain}/c/${slug}`;
}

export function getPublicCheckinDisplay(slug: string): string {
  return getPublicCheckinUrl(slug).replace(/^https?:\/\//, "");
}
