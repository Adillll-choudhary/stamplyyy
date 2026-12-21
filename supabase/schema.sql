-- ============================================================================
-- Cafe Loyalty & Automated WhatsApp Marketing SaaS — Supabase Schema
-- Run this SQL file inside your Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. CAFES (Multi-tenant organizations)
-- ----------------------------------------------------------------------------
create table if not exists public.cafes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null default 'Crafted daily for regulars.',
  style_label text not null default 'Artisan Roastery',
  featured_item text not null default 'Signature Pour',
  featured_type text not null default 'Espresso & Bake',
  brand_color text not null default '#2563EB',
  surface_color text not null default '#EFECE6',
  theme_variant text not null default 'bakery-card'
    check (theme_variant in ('bakery-card', 'espresso-clean', 'emerald-wave')),
  logo_url text,
  hero_image_url text,
  secondary_image_url text,
  welcome_discount_pct integer not null default 10 check (welcome_discount_pct between 1 and 90),
  birthday_discount_pct integer not null default 25 check (birthday_discount_pct between 1 and 90),
  winback_days integer not null default 30 check (winback_days between 1 and 365),
  winback_discount_pct integer not null default 20 check (winback_discount_pct between 1 and 90),
  admin_passcode text not null default '1234',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. CUSTOMERS (Scoped per cafe; unique phone per cafe)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  cafe_id uuid not null references public.cafes(id) on delete cascade,
  full_name text not null,
  phone text not null, -- Normalized E.164 format e.g. +919876543210
  dob date not null,
  whatsapp_opt_in boolean not null default false,
  visit_count integer not null default 1 check (visit_count >= 1),
  last_visit_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_cafe_phone_unique unique (cafe_id, phone)
);

create index if not exists idx_customers_cafe_last_visit
  on public.customers (cafe_id, last_visit_date);
create index if not exists idx_customers_cafe_dob
  on public.customers (cafe_id, extract(month from dob), extract(day from dob));

-- ----------------------------------------------------------------------------
-- 3. COUPONS (Single-use codes for check-in, birthday, and win-back)
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  cafe_id uuid not null references public.cafes(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  code text not null unique,
  offer_type text not null check (offer_type in ('welcome', 'birthday', 'winback')),
  discount_pct integer not null check (discount_pct between 1 and 90),
  status text not null default 'active' check (status in ('active', 'redeemed', 'expired')),
  issued_for_visit_date date, -- Used for win-back deduplication per visit
  issued_year integer,        -- Used for birthday deduplication per calendar year
  expires_at timestamptz,
  redeemed_at timestamptz,
  redeemed_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_coupons_cafe_status
  on public.coupons (cafe_id, status);
create index if not exists idx_coupons_customer
  on public.coupons (customer_id, offer_type);

-- Prevent duplicate birthday coupons for the same customer in the same year
create unique index if not exists idx_coupons_unique_birthday_per_year
  on public.coupons (customer_id, issued_year)
  where offer_type = 'birthday';

-- Prevent duplicate win-back coupons for the same customer visit date
create unique index if not exists idx_coupons_unique_winback_per_visit
  on public.coupons (customer_id, issued_for_visit_date)
  where offer_type = 'winback';

-- ----------------------------------------------------------------------------
-- 4. MESSAGE LOGS (Audit trail of WhatsApp Cloud API sends & dry runs)
-- ----------------------------------------------------------------------------
create table if not exists public.message_logs (
  id uuid primary key default gen_random_uuid(),
  cafe_id uuid not null references public.cafes(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  coupon_id uuid references public.coupons(id) on delete set null,
  campaign_type text not null check (campaign_type in ('birthday', 'winback')),
  template_name text not null,
  phone text not null,
  status text not null check (status in ('sent', 'dry_run', 'failed')),
  provider_message_id text,
  error_message text,
  payload_preview jsonb,
  reference_visit_date date, -- Matches customer.last_visit_date for win-back dedupe
  reference_year integer,    -- Matches calendar year for birthday dedupe
  sent_at timestamptz not null default now()
);

create index if not exists idx_message_logs_cafe_sent_at
  on public.message_logs (cafe_id, sent_at desc);

create unique index if not exists idx_message_logs_birthday_dedupe
  on public.message_logs (customer_id, campaign_type, reference_year)
  where campaign_type = 'birthday' and status in ('sent', 'dry_run');

create unique index if not exists idx_message_logs_winback_dedupe
  on public.message_logs (customer_id, campaign_type, reference_visit_date)
  where campaign_type = 'winback' and status in ('sent', 'dry_run');

-- ----------------------------------------------------------------------------
-- Updated-at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_cafes_updated_at on public.cafes;
create trigger set_cafes_updated_at
  before update on public.cafes
  for each row execute function public.handle_updated_at();

drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at
  before update on public.customers
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- All public check-ins, admin actions, and cron triggers run securely through
-- Next.js API Route Handlers using SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS).
-- Direct anon access is restricted to reading public cafe branding only.
-- ----------------------------------------------------------------------------
alter table public.cafes enable row level security;
alter table public.customers enable row level security;
alter table public.coupons enable row level security;
alter table public.message_logs enable row level security;

-- Public can read non-sensitive cafe info (needed if client components query branding)
drop policy if exists "Public can view cafe branding" on public.cafes;
create policy "Public can view cafe branding"
  on public.cafes
  for select
  to anon, authenticated
  using (true);

-- Explicit deny-all policies for anon clients on private PII tables
drop policy if exists "No direct anon access to customers" on public.customers;
create policy "No direct anon access to customers"
  on public.customers
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "No direct anon access to coupons" on public.coupons;
create policy "No direct anon access to coupons"
  on public.coupons
  for all
  to anon
  using (false)
  with check (false);

drop policy if exists "No direct anon access to message_logs" on public.message_logs;
create policy "No direct anon access to message_logs"
  on public.message_logs
  for all
  to anon
  using (false)
  with check (false);

-- ----------------------------------------------------------------------------
-- Seed the 3 Sample Cafes (Matches our 3 UI themes out of the box)
-- ----------------------------------------------------------------------------
insert into public.cafes (
  slug, name, tagline, style_label, featured_item, featured_type,
  brand_color, surface_color, theme_variant, logo_url, hero_image_url, secondary_image_url,
  welcome_discount_pct, birthday_discount_pct, winback_days, winback_discount_pct
) values
(
  'cinnacin',
  'Cinnacin',
  'IRRESISTIBLY GOLDEN CRUST.',
  'Artisan Gourmet',
  'Laminaire',
  'Croissant Loaf',
  '#2563EB',
  '#EFECE6',
  'bakery-card',
  '/images/cinnacin-logo.svg',
  '/images/cinnacin-pastry.jpg',
  '/images/cinnacin-knot.jpg',
  15, 25, 30, 20
),
(
  'brew',
  'BREW',
  'ESPRESSO HOT AND READY.',
  'Daily Specialty',
  'Red Cup',
  'Signature Latte',
  '#D9232B',
  '#F7F5F2',
  'espresso-clean',
  null,
  '/images/brew-cup.jpg',
  null,
  10, 20, 30, 15
),
(
  'verdant',
  'Verdant',
  'Amazing taste of cold brew.',
  'Botanical Bar',
  'Matcha Swirl',
  'Iced Cold Brew',
  '#0B6B45',
  '#FFFFFF',
  'emerald-wave',
  null,
  '/images/verdant-drinks.jpg',
  null,
  15, 30, 30, 20
)
on conflict (slug) do nothing;
