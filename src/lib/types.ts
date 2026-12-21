export type ThemeVariant = "bakery-card" | "espresso-clean" | "emerald-wave";

export type OfferType = "welcome" | "birthday" | "winback";
export type CouponStatus = "active" | "redeemed" | "expired";
export type MessageStatus = "sent" | "dry_run" | "failed";

export interface Cafe {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  style_label: string;
  featured_item: string;
  featured_type: string;
  brand_color: string;
  surface_color: string;
  theme_variant: ThemeVariant;
  logo_url: string | null;
  hero_image_url: string | null;
  secondary_image_url: string | null;
  welcome_discount_pct: number;
  birthday_discount_pct: number;
  winback_days: number;
  winback_discount_pct: number;
  admin_passcode?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  cafe_id: string;
  full_name: string;
  phone: string; // E.164 format: +91XXXXXXXXXX
  dob: string; // YYYY-MM-DD
  whatsapp_opt_in: boolean;
  visit_count: number;
  last_visit_date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  cafe_id: string;
  customer_id: string;
  code: string;
  offer_type: OfferType;
  discount_pct: number;
  status: CouponStatus;
  issued_for_visit_date: string | null;
  issued_year: number | null;
  expires_at: string | null;
  redeemed_at: string | null;
  redeemed_by: string | null;
  created_at: string;
}

export interface MessageLog {
  id: string;
  cafe_id: string;
  customer_id: string;
  coupon_id: string | null;
  campaign_type: "birthday" | "winback";
  template_name: string;
  phone: string;
  status: MessageStatus;
  provider_message_id: string | null;
  error_message: string | null;
  payload_preview: Record<string, unknown> | null;
  reference_visit_date: string | null;
  reference_year: number | null;
  sent_at: string;
}

export interface CouponWithCustomer extends Coupon {
  customer_name: string;
  customer_phone: string;
}

export interface MessageLogWithCustomer extends MessageLog {
  customer_name: string;
  coupon_code: string | null;
}

export interface DashboardStats {
  total_customers: number;
  visits_this_month: number;
  upcoming_birthdays_7d: number;
  due_for_winback: number;
  messages_sent: number;
  active_coupons: number;
  redeemed_coupons: number;
}

export interface DashboardPayload {
  mode: "supabase" | "demo";
  cafe: Omit<Cafe, "admin_passcode">;
  stats: DashboardStats;
  customers: Customer[];
  coupons: CouponWithCustomer[];
  message_logs: MessageLogWithCustomer[];
}
