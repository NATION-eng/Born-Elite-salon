# Born Elite Unisex Salon & Spa

**Slogan:** *Elite looks for everyone....*  
**Official Call / WhatsApp:** `0814 874 1382` · **Email:** `borneliteunisexsalon@gmail.com` · **Social:** `@borneliteunisexsalon`

Browser-based web application for **Born Elite Unisex Salon & Spa**, built with **Next.js (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL + RLS + Private Storage), and Paystack**, aligned to **PRD Version 1.8** and audited against [docs/PRD_v1_8_AUDIT_PLAN.md](./docs/PRD_v1_8_AUDIT_PLAN.md).

---

## Core Capabilities

- **50/50 Unisex Showcase & Booking (`/`, `/book`)**: Equal navigation and paths across **Male**, **Female**, **Kids**, and **Spa & Body**, backed by all **166 Section 14 catalogue items** (`146` services + `20` products, preserving `8` `"from"` starting-price items).
- **Female Hairstyle Details & Secure Photo Upload (`/book`, `/api/uploads/hairstyle`)**: Phone gallery/camera upload with preview/replace/remove before submit, magic-byte validation (`file-type`), EXIF/GPS stripping and WebP optimization (`sharp`), private non-public storage, and expiring signed URLs for authorised stylists.
- **Club Membership & Paystack Gateway (`/club`, `/api/club/checkout`, `/api/paystack/verify`, `/api/paystack/webhook`)**: Server-side kobo pricing, single/family cover, personal clipper add-on, printed card delivery/pickup address (`C-07`), raw-body HMAC-SHA512 webhook verification, idempotent activation, and an interactive Paystack test sandbox until `sk_test_...` / `sk_live_...` keys are added.
- **Walk-In Loyalty & Anti-Fraud Referrals (`/loyalty`)**: Round 1 (`4 visits -> 5th half price`) and Round 2 (`4 more -> 5th free qualifying service`), single-use rotating till tokens (`BELT-...`) instead of static reusable QR codes, and E.164 phone-normalized 5-friend referrals with staff approval logging.
- **Gift Cards (`/gift-cards`)**: Amount or service-based digital/printable vouchers with separate Paystack checkout (`C-04`), 90-day validity, and atomic single-use till redemption.
- **Complaints & Positive Remarks (`/feedback`)**: Private complaint intake, SLA tracking, consent-gated testimonials, and a strict **named-staff firewall** enforced in both application logic and PostgreSQL RLS.
- **Client Account Portal & Single-Booking Lookup (`/account`, `/lookup`)**: Verified OTP session for digital cards/history (`/account`), while `bookingRef + phone` lookup (`/lookup`) stays strictly scoped to single-booking read-only status (`C-09`).
- **Staff & Admin Portal (`/admin`)**: Role-based views (Owner/Admin, Front Desk, Barber, Stylist, Spa/Nail/Lash Tech, Tattoo Artist) with MFA on privileged accounts, QR till camera/manual lookup, lost-card deactivation/replacement, in-salon club enrolment (`C-08`), CSV export, and live 166-item CMS editor.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
   SUPABASE_SECRET_KEY=<your-supabase-secret-key>
   PAYSTACK_SECRET_KEY=<sk_test_... or sk_live_...>
   ```

3. **Provision Supabase PostgreSQL:**
   In Supabase Dashboard -> **SQL Editor**, run:
   - [`supabase/migrations/0001_initial_schema.sql`](./supabase/migrations/0001_initial_schema.sql)
   - [`supabase/seed.sql`](./supabase/seed.sql)

4. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
