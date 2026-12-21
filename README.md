# Stamply — Multi-Tenant Cafe Loyalty & Automated WhatsApp Retention

Built with **Next.js 15 (App Router)**, **Tailwind CSS**, **Framer Motion**, **Supabase Postgres**, and **Meta WhatsApp Cloud API**.

> Built by [Coldune Studio](https://coldunestudio.com)

---

## Features

- **Multi-Tenant Showcase (`/`)**: Full-width Apple-style glassmorphism showcase with live cafe switching, widescreen editorial photography, category filtering (`All`, `Cinnacin`, `BREW`, `Verdant`, `Bakery`, `Coffee`), live theme spotlight card, and floating dark pill dock.
- **Public QR Check-In (`/c/[cafeSlug]`)**: Mobile-first branded form with Full Name, Indian `+91` WhatsApp validation, Day/Month/Year DOB selector, required opt-in checkbox, returning guest visit counter increment, single-use barcode coupon pass, and step-by-step `"How it works"` guide.
- **Admin Dashboard (`/admin/[cafeSlug]`)**: Protected staff console with:
  - Dynamic full-bleed tenant hero banner & frosted glass nav pills (`Overview`, `Guests`, `Logs`, `Settings`)
  - 5 KPI cards (Total Customers, Visits This Month, Upcoming Birthdays 7d, Win-Back Due, Messages Sent)
  - 4 Analytics cards (Active Regulars Radar, Jul–Dec Return Rate Spline, Mon–Sun Weekly QR Scans, Top Regulars League)
  - Counter Coupon Redemption lookup & single-use lock with Recent Redemptions
  - Upcoming Birthdays, Win-Back queue, Recent WhatsApp Automations feed, and CSV customer export
  - Brand/Offer Settings & Spotlight-style **Printable Table QR PNG** generator (pointing to `NEXT_PUBLIC_PUBLIC_URL/c/[cafeSlug]`)
- **Automated Daily Trigger (`/api/cron/send-offers`)**:
  - Compatible with **Vercel Cron** (`vercel.json`) and **GitHub Actions** (`.github/workflows/daily-offers.yml`), scheduled daily at `04:00 UTC` (`09:30 AM IST`).
  - **Rule 1 (Birthday):** matches `dob` month/day, once per calendar year.
  - **Rule 2 (Win-Back):** matches `today - last_visit_date == winback_days`, once per visit.
  - Guarded by `CRON_SECRET` and `DRY_RUN=true` safety flag.

### Pre-Seeded Cafes
| Cafe | Route | Neighborhood |
|---|---|---|
| **Cinnacin** | `/c/cinnacin` · `/admin/cinnacin` | Indiranagar, Bengaluru |
| **BREW** | `/c/brew` · `/admin/brew` | Sector 18, Noida |
| **Verdant** | `/c/verdant` · `/admin/verdant` | Bandra West, Mumbai |

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.  
Without Supabase env vars, Stamply automatically runs with a seeded local store (`.data/demo-store.json`, gitignored) so everything works immediately.

---

## Deploy to Vercel (Recommended)

1. **Import repo** (`https://github.com/Adillll-choudhary/stamplyyy`) in [Vercel](https://vercel.com/new).
2. **Framework Preset:** Next.js (auto-detected).
3. **Set Environment Variables** (see `.env.example`):

   | Variable | Description |
   |---|---|
   | `SUPABASE_URL` | Your Supabase project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
   | `WHATSAPP_TOKEN` | Meta permanent system user token |
   | `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Cloud API phone number ID |
   | `WHATSAPP_BIRTHDAY_TEMPLATE` | Approved template name (default `cafe_birthday_offer`) |
   | `WHATSAPP_WINBACK_TEMPLATE` | Approved template name (default `cafe_winback_offer`) |
   | `CRON_SECRET` | Random bearer secret protecting `/api/cron/send-offers` |
   | `DRY_RUN` | Keep `true` while testing logs; switch to `false` for live sends |
   | `ADMIN_PASSWORD` | Staff dashboard login passcode |
   | `SESSION_SECRET` | 32+ char random HMAC secret for session cookies |
   | `NEXT_PUBLIC_PUBLIC_URL` | Live base URL printed on Table QR PNGs (e.g. `https://stamply.vercel.app`) |

4. **Set up Supabase Database:**
   - Open your Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `cafes`, `customers`, `coupons`, `message_logs` tables, deduplication unique indexes, updated-at triggers, RLS policies, and initial cafe seed rows.
5. **Deploy!** Vercel automatically registers the daily cron defined in `vercel.json`.

---

## Meta WhatsApp Cloud API Template Variables

Both `cafe_birthday_offer` and `cafe_winback_offer` templates expect 4 body parameters in order:
1. `{{1}}` — Customer first name
2. `{{2}}` — Cafe name
3. `{{3}}` — Discount (e.g. `25%`)
4. `{{4}}` — Unique coupon code (e.g. `CIN-BDY-8421`)

### Manual Cron Test

```bash
curl -X POST https://your-domain.vercel.app/api/cron/send-offers \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

---

## GitHub Actions Alternative Cron

To run the daily trigger via `.github/workflows/daily-offers.yml`, add two repository secrets under **Settings → Secrets and variables → Actions**:
- `APP_URL` (e.g. `https://your-domain.vercel.app`)
- `CRON_SECRET`
