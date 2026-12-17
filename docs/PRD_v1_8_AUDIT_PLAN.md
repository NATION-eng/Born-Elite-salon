# Born Elite Unisex Salon & Spa — Comprehensive Audit Plan (PRD v1.8)

> [!IMPORTANT]
> **PRD v1.8 Readiness Verdict: ~95% Structurally Complete — Ready for Client Gate 0 Sign-Off After Minor Register Cleanup**
> **Version 1.8 (17 December 2026, 20 pages)** closed nearly every structural, wording, back-propagation, RBAC, NDPA-operations, and Gate-1-contract gap identified in v1.7. All **166 Section 14 catalogue rows** (`146` services + `20` products, `8` `"from"` prices) remain intact.
> **Two final items stand before Sprint 1 build & card printing:** (1) **all 12 rows in Table `17.1` are still `Pending`** (zero client sign-offs recorded), and (2) **a subtle ID-reassignment collision in Table `17.1` (`V18-01`)** replaced the original `C-06` and `C-09` questions instead of giving them rows — plus `C-10`/`C-12` mega-bundling and 4 un-indexed prose bullets. Close the **7 residual findings (`1 P0, 3 P1, 2 P2, 1 P3`)** using the **non-disruptive Addendum in Section 4** to lock Gate 0 cleanly without rewriting v1.8 from scratch.

---

## 1. Document Baseline

| Field | Detail |
| :--- | :--- |
| **Product** | Born Elite Unisex Salon & Spa — Browser-based Web Application (non-native) |
| **Audited Version** | **PRD Version 1.8 — 17 December 2026 (20 pages)** |
| **Workspace State** | Greenfield (`Born Elite salon/` contains no source code or assets yet) |
| **Locale / Compliance** | Nigeria (`₦` NGN, `0814 874 1382`, `Africa/Lagos` WAT / UTC+1, Paystack, NDPA 2023) |
| **Contacts / Brand** | `0814 874 1382` · `borneliteunisexsalon@gmail.com` · `@borneliteunisexsalon` (YouTube, Instagram, Facebook, Twitter / X) · Slogan: `"Elite looks for everyone...."` |
| **Catalogue Verified** | **166 items intact** across p.9–15 (`146` services in 14.1–14.11 + `20` products in 14.12; `8` `"from"` starting-price items) |
| **Confirmed Out of Scope** | Native iOS/Android apps, social-media handling, branding services (Sec 13) |

---

## 2. Forensic Closure Tracker: v1.7 (`V17-01`–`V17-08`) → v1.8

| v1.7 ID | Finding Summary | v1.8 Status | Exact Verification Note (p.1–20) |
| :--- | :--- | :---: | :--- |
| **V17-01** | Dangling `C-06`/`C-09`/`C-10` & missing register table | **PARTIAL** | Structured Table **`17.1`** added (p.18–20) with `C-01/C-02` through `C-12`. **New defect:** `C-06`, `C-09`, `C-10` were reassigned to QR loyalty, Auth, and Privacy/RBAC — silently dropping two original questions (`V18-01`). All rows remain `Pending`. |
| **V17-02** | Residual `"free-cut"`, `"after each cut"`, `"female bookings"`, `"barber/stylist"` | **MOSTLY CLOSED** | Sec 5.1 b3 (`free-service`), Sec 17 `C-03` (`free-service`), Sec 9 b1 (`staff-confirmed scan/token after each paid visit`), and Sec 11 (`barber/stylist/spa/nail/lash/tattoo staff`) all **fixed**. Minor leftover: Sec 3 still says `"Female category"` / `"each female booking"` rather than *"hair bookings"* (`V18-04`), and Sec 17 RBAC omits `tattoo` (`V18-03`). |
| **V17-03** | Sec 17 rules not back-propagated into body | **CLOSED** | Sec 4 (in-salon join), Sec 9 (anti-fraud rule), Sec 10 (named-staff firewall), and Sec 11 (RBAC, reversals, refunds, exports, family sub-accounts, MFA) are all back-propagated. |
| **V17-04** | Dropped `"to confirm"` rules + unflagged Sec 14 rows | **PARTIAL** | All missing rules & Sec 14 flags now appear in **prose bullets** (p.18, p.20) — **but are un-indexed** outside Table `17.1` (`V18-02`). |
| **V17-05** | RBAC edge gaps | **MOSTLY CLOSED** | Sec 11 (p.8) now specifies `tattoo`, Front Desk ban, stamp reversals, refunds, CSV export log, family sub-accounts, and unambiguous MFA. Minor sync gap vs Sec 17 bullet (`V18-03`). |
| **V17-06** | NDPA operational gaps | **CLOSED** | Sec 17 p.20 adds NDPC registration/DPO check, cross-border transfer, concrete retention periods, 72h breach timeline, and DSAR handling. |
| **V17-07** | Missing Gate 1 engineering contracts | **PARTIAL** | High-level Gate 1 contracts bullet added on p.20 (Paystack, uploads, concurrency, card state machine, ESP, backups, monitoring, audit logs). Edge clauses still need ADR detail (`V18-05`). |
| **V17-08** | Orphaned `Product type` row & split tables | **OPEN (P3)** | `Product type` still orphaned on p.2; `17.1` header orphaned on p.18 while rows sit on p.19–20; split Sec 14 tables lack repeated `<thead>` (`V18-07`). |

---

## 3. Residual Defects in PRD v1.8 (`V18-01`–`V18-07`)

| ID | Severity | v1.8 Location | Finding | Exact Fix |
| :--- | :---: | :--- | :--- | :--- |
| **V18-01** | **P0** | Table `17.1` (p.19) vs p.18 prose | **ID-Reassignment Collision Silently Drops 2 Original Questions:** Table `17.1` assigns `C-06` = QR loyalty, `C-09` = Customer auth, `C-10` = Privacy/RBAC. That **orphans** the two earlier restored questions: (a) **hairstyle fields limited to *hair* bookings + optional male photo parity + required/max count**, and (b) **family shared vs individual ID cards & `account → member → card_token` schema** (resolving Sec 8 *"one customer record"*). *(The 3rd, slogan/copy/`₦`/WAT, sits in p.20 prose.)* | Keep v1.8 IDs `C-01`–`C-12` **frozen**; append **`C-13`**, **`C-14`**, **`C-15`** (Section 4.1 below) and update the p.18 note. |
| **V18-02** | **P1** | Table `17.1` (p.19–20) + p.18/p.20 prose | **Mega-Bundled & Un-Indexed Rows:** `C-12` lumps **5 independent sign-offs** (club tiers/prices, family limits, gift cards, reminders, feedback) into 1 `Pending` cell; `C-10` lumps NDPA + RBAC/MFA + retention + breach. Plus **3 prose lists** (p.18 *dropped items*, p.20 *remaining dropped rules*, p.20 *Sec 14 entries*) lack row IDs, Owners, or Date cells. | Split `C-12` → `C-12a`–`C-12f`, `C-10` → `C-10a`–`C-10c`, and index every un-indexed item (Section 4.2–4.3) so items sign off independently. |
| **V18-03** | **P1** | Sec 11 (p.8) vs Sec 17 RBAC (p.18) | **Sec 11 / Sec 17 RBAC Sync Gap:** Sec 11 includes **`tattoo`** staff and unambiguous MFA (*"Owner/Admin and any account with payment, refund, export or report access"*), whereas Sec 17 omits `tattoo` and retains ambiguous MFA phrasing. Gate 1 must also lock: Front Desk hairstyle photo access, lost-card deactivation authority, price/CMS edit lock, and Family sub-account isolation (no main member Paystack receipts or private complaints). | Align Sec 17 bullet to Sec 11 and ratify the **WS-08 Matrix**. |
| **V18-04** | **P1** | Sec 3 (p.3) vs Sec 14 (p.9) | **Hairstyle Field Trigger Scope:** Sec 3 b2 says *"bookings in the Female category"* and b3 says *"each female booking"*, while Sec 14 (p.9) says *"Female-category **hair** bookings"*. Leaving it broad could force hairstyle name/photo fields on waxing, teeth, massage, or nails bookings. | Align Sec 3 wording to *"Female-category hair bookings"* (pending `C-13` decision on male/other categories). |
| **V18-05** | **P2** | Sec 17 p.20 *Gate 1 engineering contracts* | **Edge Clauses Missing from Engineering Contract Bullets:** Expand inside Gate 1 ADRs: (a) Paystack **raw-body** HMAC-SHA512, `NGN` + amount + `status==="success"` check, delayed bank transfers, retry-without-double-charge, `refund.*`/`charge.dispute.*` webhooks, fee-bearer, test→live isolation; (b) Upload **iPhone HEIC**, **magic-byte MIME**, max photo count, compression, orphan cleanup; (c) Card states missing **`stock_unassigned`**, **`cancelled`**, **`voided_refunded`** (clarify `replaced` vs `deactivated`); (d) Booking **`price_at_booking` immutable snapshot**, opaque ref, `start`/`end` duration, multi-service add-ons, `T-30`/`T-15` edge cases; (e) **PWA / offline** scope; (f) **Revision history & sign-off block**. | Capture verbatim inside **Gate 1 Technical Architecture Pack**. |
| **V18-06** | **P2** | Sec 4, 10, 17 | **Minor Redundancy / Cross-Refs:** Sec 10 keeps the narrower *"cannot delete"* line directly beneath the broader `Named-staff firewall` bullet (also explicitly verify `reply`/`internal notes` blocked); Sec 4 lacks a 1-line link to Sec 17 Gate 1 Paystack contracts; Sec 17 repeats *"opening hours / gallery / staff photos"* on p.17 and p.18. | Minor copy cleanup during Gate 0 freeze. |
| **V18-07** | **P3** | PDF Layout (p.1–2, 9–13, 18–20) | `Product type` orphaned on p.2; `17.1` table header orphaned on p.18 (rows p.19–20); split Sec 14 tables (14.1, 14.4, 14.6, 14.8) lack repeated `<thead>`. | Fix CSS `break-inside: avoid` / `thead` repeat on final signed PDF export. |

---

## 4. Non-Disruptive Table `17.1` Sign-Off Addendum (Fixes `V18-01` & `V18-02`)

*Keep all existing v1.8 IDs (`C-01`–`C-12`) intact. Append `C-13`–`C-15`, split bundled rows `C-10`/`C-12`, and assign IDs to the prose bullets below so the client can sign Gate 0 without renumbering v1.8.*

### 4.1 Missing Rows to Append (`C-13` – `C-15`) & Split Trackers

| ID | Decision Item | PRD Sec(s) | Owner | Approved Value | Status | Date |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **C-13** | Hairstyle details/photo trigger: **hair bookings only** (not waxing/nails/teeth/massage)? Optional male design/lock photo parity? Required or optional? Max photos & MB? | 3, 14 | Client / Product | `[TBD]` | Open (P0) | |
| **C-14** | Family card schema: **1 shared card** or **individual card per member**? Confirm `account → member → card_token` (resolves Sec 8 *"one customer record"*) & sub-account visibility. | 4, 8, 11 | Client / Tech | `[TBD]` | Open (P0) | |
| **C-15** | Brand copy & locale constants: slogan **4 dots `....`** vs `...`/`…`, avoid em-dashes in UI copy, explicit **`₦ NGN`** & **`Africa/Lagos`** across app/cards/receipts, revision sign-off owner. | Cover, 2, 15 | Client / Designer | `[TBD]` | Open (P1) | |
| **C-10a** | *Split:* Ratify **WS-08 RBAC Matrix** (incl. `tattoo`, Front Desk limits, Family sub-account, Owner/privileged MFA). | 10, 11, 17 | Client / Tech | `[TBD]` | Open (P0) | |
| **C-10b** | *Split:* **NDPA 2023 Policy Values** (retention periods per record, NDPC/DPO status, cross-border hosting, 72h breach owner, DSAR process). | 17 | Client / Legal | `[TBD]` | Open (P0) | |
| **C-10c** | *Split:* **Consents** (Kids parental, third-party referral phone non-marketing, revocable testimonial, gallery model releases). | 2, 6, 10, 14.2, 17 | Client / Legal | `[TBD]` | Open (P0) | |
| **C-12a** | *Split:* **Club tiers/prices/duration/renewal**, upgrade proration, grace period, exact member discount/SKU map (Dry vs Wet mani/pedi), **personal clipper** price & storage, **member photo** on ID card. | 4, 8, 14.10 | Client | `[TBD]` | Open (P0) | |
| **C-12b** | *Split:* **Family cap** (max persons & who qualifies). | 4 | Client | `[TBD]` | Open (P0) | |
| **C-12c** | *Split:* **Loyalty & Referral rules:** reward-visit earns stamp?, stamp transferability?, expiry & post-Round-2 restart, min qualifying price, club↔walk-in transition, referral paid-visit rule, 6th+ rollover, stacking, club-member eligibility. | 5, 6 | Client | `[TBD]` | Open (P0) | |
| **C-12d** | *Split:* **Gift cards:** values vs service-based, exact validity (90d vs 3 mo), design, balance carry-over/top-up, refund policy, pre-printed stock activation. | 7, 8 | Client | `[TBD]` | Open (P0) | |
| **C-12e** | *Split:* **Booking, Reminders & Nudges:** reminder channel (WhatsApp/SMS/email/in-app), booking window, cancel/reschedule window, late/no-show, deposit %, choose staff by name, nudge intervals per service, multi-service add-ons. | 3 | Client | `[TBD]` | Open (P0) | |
| **C-12f** | *Split:* **Complaints/Feedback & Site Ops:** anonymous?, prior visit required?, photo attachment?, initial-response SLA + **escalation timer**, alert recipient(s), public testimonials?, address, opening hours/holidays, staff profiles, card size/material/qty/replacement fee, **Product sales (14.12)** in-app vs in-salon, hosting/ESP/WhatsApp/SMS vendor & budget, **PWA offline card cache**. | 2, 8, 10, 13, 14.12 | Client / Ops | `[TBD]` | Open (P1) | |

### 4.2 Section 14 Catalogue Exception Sign-Off (`C-11` Breakdown — 166 Items Verified Intact)

*Counts verified identical in v1.8 (p.9–15): 14.1 (`19`), 14.2 (`6`), 14.3 (`4`), 14.4 (`12`), 14.5 (`13`), 14.6 (`12`, 1 `"from"`), 14.7 (`15`), 14.8 (`17`, 1 `"from"`), 14.9 (`20`, 6 `"from"`), 14.10 (`18`), 14.11 (`10`), 14.12 (`20`) = **146 services + 20 products = 166 items (8 `"from"`)**.*

| Sub-ID | Item / Anomaly | Action Needed Pre-Seed | Decision |
| :--- | :--- | :--- | :--- |
| **CAT-01** | 14.8 `Nail cleaning (dry pedicure with top coat)` `₦3,000` | Under **Hand nails** — typo for *manicure*? Duplicate of 14.10 `Dry Manicure` (`₦3k`)? | `[TBD]` |
| **CAT-02** | 14.1 `Shave` vs `Shaving and dye lining` | Both `₦1,500` (`₦0` delta for dye lining). | `[TBD]` |
| **CAT-03** | 14.1 vs 14.5 `weaving all back` | Male w/ attachment `₦15k` vs Female `₦5k` (`3×`); w/o `₦5k` vs `₦3.5k`. | `[TBD]` |
| **CAT-04** | 14.8 `Small toe` (`₦5k`) vs `Big toe` (`₦2.5k`) vs `All toes` (`₦6k`) | Clarify 4 small toes vs 1; gel vs acrylic on Big/All toes. | `[TBD]` |
| **CAT-05** | 14.12 `Smirnoff Ice` (`₦2,000`) | **Alcohol** — exclude online or enforce 18+ gate & licensing. | `[TBD]` |
| **CAT-06** | 14.11 `Teeth braces` (`₦35k`) & `Teeth whitening` (`₦30k`) | Clinical/regulatory scope, practitioner qualification, consent/disclaimer. | `[TBD]` |
| **CAT-07** | 14.9 **All 6 tattoos** (`from ₦15k–₦500k`) + `Microblading` | 18+ (permanent), consultation, deposit, medical/aftercare consent. | `[TBD]` |
| **CAT-08** | 14.12 `PET` (`₦500`) vs `Can drinks` (`₦1,500`) | Confirm `3×` gap + individual flavour SKUs if in-app. | `[TBD]` |
| **CAT-09** | 14.8 `3D`/`Charms`/`Nail art`, 14.9 `Lash extras` | Unit pricing (`per nail / charm / set`) & add-on cart support. | `[TBD]` |
| **CAT-10** | Duplicates / overlaps | `Jerry Curls` (`₦15k`), `Hair Tinting` (`₦15k`), `Relocking` (`₦18k`) — unify w/ unisex tags? | `[TBD]` |
| **CAT-11** | 14.2 `Kids` + 14.4 `Cut 2/3/4` | Kids age cutoff; missing *"with attachment"*; plain-English label for `Cut 2/3/4` & attachment/relaxer inclusion. | `[TBD]` |
| **CAT-12** | 14.6 `5 x 7` & 14.7 `Styling` | Confirm `5 x 7` omitted intentionally in Hand/Machine wigging; explain `Styling` (`₦6k`) vs sized SKUs. | `[TBD]` |
| **CAT-13** | 14.10 `Pedicure` & `Pregnancy massage` | Male (`₦15k`) vs Female (`₦12k`) diff; trimester/safety intake note. | `[TBD]` |
| **CAT-14** | **Service durations** | Required for **all 146 services** (slot blocking & end-time). | `[TBD]` |
| **CAT-15** | **Spelling & tone** | `Hamman`→`Hammam`, `Loosing`→`Loosening`, `Hair cut`/`Haircut`, `lice` phrasing, `Deep tissue Massage`, `Basic/Acne facials`, `Hand waxing` (arm?), `little tint`, `pet bottle`→`PET`. | `[TBD]` |

---

## 5. Five-Gate Audit Lifecycle & Severity Rubric

```mermaid
flowchart LR
    G0["Gate 0: Sign Table 17.1 + Sec 4 Addendum"] --> G1["Gate 1: ADRs, RBAC, Paystack Spec & Tokens"]
    G1 --> G2["Gate 2: Staging Build, Paystack Test & Security"]
    G2 --> G3["Gate 3: UAT, Unisex, Print Proof & Perf QA"]
    G3 --> G4["Gate 4: Live Cutover & 14-Day Hypercare"]
```

| Severity | Definition | Release Impact |
| :--- | :--- | :--- |
| **P0 — Blocker** | Payment mischarge/unverified activation, QR/reward fraud, PII leak, weak auth, named-staff complaint access, missing legal/age guard, or ID-collision/unsigned Gate 0 item | Hard stop |
| **P1 — High** | Broken core flow, un-indexed/mega-bundled approvals, RBAC sync gap, hairstyle trigger scope, print defect, missing backup/ESP, WCAG AA failure | Close before Gate 3/4 |
| **P2 — Medium** | Gate 1 ADR edge clauses, minor wording redundancy, non-critical edge case, reporting enhancement | Fix or written waiver w/ SLA |
| **P3 — Low** | PDF pagination/header repetition, future backlog | Post-launch revision |

**Evidence Rule:** Every closed check requires objective proof (signed register row, automated test log, webhook/payload capture, 360/768/1440px screenshots, physical card scan video, DB reconciliation query, or restore log).

---

## 6. Comprehensive 12-Domain Audit Workstreams

### WS-01: PRD Baseline, Register Integrity & Traceability
- **Gate:** Gate 0 · **Refs:** Cover, Sec 1–17.1 · **Tracked:** `V18-01`, `V18-02`, `V18-06`, `V18-07`
- **Checks:** Freeze `C-01`–`C-12`, append `C-13`–`C-15`, split `C-10`/`C-12`, sign every P0 row with named approver + date; clean Sec 10 redundancy, Sec 4 cross-ref, and duplicate p.17–18 line; add revision history + signature block; expand Sec 12 journeys (female hair, kids, spa/add-ons, in-salon club join, lost card, complaint, renewal/upgrade, product order); apply PDF `break-inside: avoid` / `thead` repeat.

### WS-02: Brand, Unisex Equity & Real Content
- **Gate:** Gate 0 → Gate 3 · **Refs:** Cover, Sec 2, 3, 5.1, 14, 15
- **Checks:** **50/50 Male & Female equity audit** across home, nav, hero, gallery, booking (`Male / Female / Kids / Spa & Body`), club, loyalty, referrals, gift cards, and feedback (male sees *barbing/shaving/locking/grooming*; female sees *hair/braiding/nails/lashes/spa* immediately). Neutral navy/gold/white palette; exact slogan punctuation (`C-15`); vector SVG/transparent logo variants; accessible text-gold token. Zero leftover `"free cut"` / `"Time for a cut"` / `"after each cut"` leakage. Live check on `tel:+2348148741382`, `wa.me/2348148741382`, `mailto:borneliteunisexsalon@gmail.com`, and all 4 `@borneliteunisexsalon` social links. Real salon photos + signed model/testimonial releases only.

### WS-03: Booking Engine, 166-Item Catalogue & Hairstyle Upload
- **Gate:** Gate 1 → Gate 3 · **Refs:** Sec 3, 14, `C-01/C-02`, `C-11`, `C-13`, `V18-04`
- **Checks:** Seed parity for all **166 items** (or approved `CAT-01`–`CAT-15` delta); search + 4-category filter + unisex shared tags + separate Products tab; click pre-fills service/variant/duration/price; all **8 `"from"`** items prevent fixed full-price auto-charge; multi-service add-on cart (if approved); atomic DB slot lock blocks double-booking; opaque `booking_ref`, `start`/`end` time, chair/room conflict, immutable `price_at_booking` snapshot, payment status/method, reschedule audit trail; `T-30m`/`T-15m` reminders in `Africa/Lagos` (`T-20m` skips `T-30`, cancel stops jobs, idempotent retries); service-matched rebooking nudges (opt-out + suppress upcoming bookings); hairstyle upload scoped to **hair bookings** (`V18-04`/`C-13`), optional male parity check, **iOS Safari (incl. HEIC)** + **Android Chrome** gallery/camera picker, preview/change/remove, progress bar + 3G retry, **magic-byte MIME check** (blocks disguised `.php`/`.svg`/`.html`), size/count cap, EXIF/GPS strip, compression, malware scan, private signed expiring URLs, admin photo indicator + full-size lightbox, orphan cleanup.

### WS-04: Club Membership, In-Salon Enrolment & Paystack Integrity
- **Gate:** Gate 1 → Gate 4 · **Refs:** Sec 4, 12, 17 (`C-04`, `C-07`, `C-08`, `C-12a`, `C-12b`, `V18-05`)
- **Checks:** `PAYSTACK_SECRET_KEY` server-only, drop-in `TEST`/`LIVE` env vars, zero keys in client/git/logs. Separate checkout UIs for club paywall vs bookings vs gift cards sharing **one hardened Paystack service layer** (`C-04`). Paywall validates conditional delivery address vs salon pickup (`C-07`), family cap (`C-12b`), personal clipper (`C-12a`), T&C/privacy consent. Tampered client `amount` ignored; server computes exact **kobo** (`₦ × 100` integer); `displayed === charged` (explicit fee-bearer rule); **raw-body** HMAC-SHA512 `x-paystack-signature` (forged → `401`); spoofed `?reference=` never activates; verifies `status==="success"`, `currency==="NGN"`, `amount`, `reference`. Concurrent callback + webhook + 5× replay → exactly **1** membership/payment/card/email/print job; failed/abandoned retries cleanly; delayed bank transfer reconciles (dual-payment alert); `refund.*`/`charge.dispute.*` webhooks update ledger & suspend/revoke card. In-salon enrolment (`C-08`) logs cash/POS/transfer proof, issues digital card, queues printed ID, reconciles with Paystack. Test→live swap + controlled live smoke charge/refund (`E2E-17`).

### WS-05: Loyalty, Referrals & Electronic QR Anti-Fraud
- **Gate:** Gate 1 → Gate 3 · **Refs:** Sec 5, 6, 8, 9 (`C-01/C-02`, `C-03`, `C-05`, `C-06`, `C-12c`)
- **Checks:** Round 1 (4 paid → 5th half price) & Round 2 (4 paid → 10th free qualifying service); enforce reward-visit stamp, transferability, expiry, post-Round-2 restart, refund/cancel reversal, min qualifying value cap (prevent `₦300` water subsidizing `₦50k` service), club↔walk-in transitions, and walk-in vs online-non-club rule (`C-05`). **No static reusable counter QR** — staff-confirmed or dynamic single-use till token; **single DB ledger** syncs printed + digital; first-timer detection resists incognito abuse. Referrals: finalized **3-clause vs 5-referral** card design (`C-03`), E.164 phone normalization (`0814...`/`+234814...`/`234814...`), blocks self-referral / existing customers / dual claims, paid-visit evidence + staff approval (`staff_id`, date, reason), 6th+ rollover, stacking, club-member eligibility, NDPA friend-phone consent & no marketing without consent.

### WS-06: Gift Cards, Digital/Printed Card Lifecycle & Prepress QA
- **Gate:** Gate 1 → Gate 3 · **Refs:** Sec 7, 8 (`C-03`, `C-04`, `C-12d`, `C-14`, `V18-05`)

```mermaid
stateDiagram-v2
    [*] --> StockUnassigned : "Printed blank batch"
    StockUnassigned --> Active : "Sold & activated at till"
    [*] --> IssuedPending : "Online checkout started"
    IssuedPending --> Active : "Payment verified"
    IssuedPending --> Cancelled : "Failed / abandoned"
    Active --> Redeemed : "Atomic single-use redeem"
    Active --> Expired : "Past validity (WAT)"
    Active --> VoidedRefunded : "Refund / dispute"
    Active --> Replaced : "Lost card deactivated"
    Replaced --> Active : "New token linked"
    Redeemed --> Active : "Pre-visit cancel (policy)"
```

- **Checks:** `membership_account → member_profile → card_token` schema (`C-14`); cryptographically random opaque QR tokens (no sequential IDs, no raw PII in plaintext QR); rate-limited lookup; dynamic live status check defeats screenshot fraud; exact `Africa/Lagos` expiry boundary; gifting delivery leaks no voucher secret to referrers/analytics; price-rise & balance carry-over/top-up rules; **atomic single-use redemption** (2 concurrent tills → 1 wins); lost-card deactivation triggers immediate **red alert** on scan + audit log + replacement fee; fulfilment queue (`queued → printing → ready → out_for_delivery → delivered`); prepress QA (CMYK, 300 DPI, bleed/safe zone, QR quiet zone, **physical proof scan on 3+ phones incl. budget Android & iOS + USB scanner under salon lighting**).

### WS-07: Complaints, Feedback & Fairness
- **Gate:** Gate 2 → Gate 3 · **Refs:** Sec 10, 17 (`C-10a`, `C-12f`)
- **Checks:** Complaint & positive remark flows, category/rating/free text/optional visit link/optional photo (WS-03 security), anonymous/prior-visit rules, spam rate limiting; opaque ref ID, acknowledgement, lifecycle (`new → in review → responded → resolved → closed`), **initial-response SLA + unresolved escalation timers**; IDOR-safe customer lookup (auth or signed token, never `#1001`); **named-staff firewall (`403` on view/internal notes/reply/edit/assign/close/delete)**; Front Desk cannot delete/close/archive; testimonial consent + timestamp + instant unpublish revocation (cache busted); stored XSS escaping; report accuracy vs DB fixtures.

### WS-08: Admin Dashboard, Hardened RBAC Matrix & Reporting
- **Gate:** Gate 1 → Gate 3 · **Refs:** Sec 11, 17 (`C-10a`, `V18-03`)

| Capability | Owner / Admin *(MFA)* | Front Desk *(MFA if payment/report)* | Barber / Stylist / Spa / Nail / Lash / Tattoo | Customer *(OTP/Email)* | Family Sub-Account |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Bookings (view / `arrived` / `completed`) | All | All | Assigned only | Own only | Own only |
| Edit prices, durations, tiers, hours, CMS | Yes | No | No | No | No |
| Female hairstyle photos (signed URL lightbox) | All | Prep only | Assigned only | Own upload | Own upload |
| In-salon club enrol / Paystack refs | Full + refunds | Enrol only (no refund/keys) | No | Self paywall | No |
| Loyalty stamp award / manual reverse | Award + reverse *(logged)* | Award only (no reverse) | Policy TBD (pref. No) | View own | Policy TBD |
| Approve/reject referral & reward | Yes *(reason logged)* | Policy TBD | No | Submit / view own | Policy TBD |
| Activate / redeem / deactivate lost card | All *(deactivate + refund)* | Activate/redeem (flag lost) | No | View own active | View own card |
| Complaints inbox | Full *(close/archive)* | Triage/reply; **NO delete/close/archive/named** | **BLOCKED if named**; none else | Own submitted | Own submitted |
| Reports & CSV/PII exports | Full *(audit logged)* | Daily till summary only | None | None | None |
| Staff accounts, roles & payment keys | Yes | No | No | No | No |

- **Additional Checks:** Expanded no-dev CMS (services, durations, tiers, hours, holidays, staff, reminders, gallery, products, clipper price, SLA timers, nudge intervals, testimonials); archive-only soft delete for referenced services; till QR camera + manual fallback + USB scanner wedge; immutable approval & privileged audit logs; WAT midnight boundary reconciliation (bookings + Paystack + in-salon + gift cards + products + clippers); CSV formula-injection escaping (`=`, `+`, `-`, `@`); shared-till idle lock, login lockout, instant offboarding revocation.

### WS-09: Authentication, Security Hardening & NDPA 2023
- **Gate:** Gate 2 → Gate 4 · **Refs:** Sec 3, 4, 6, 10, 11, 17 (`C-09`, `C-10b`, `C-10c`)
- **Checks:** Verified phone OTP and/or email auth (expiring, rate-limited, lockout) for membership, loyalty, gift cards, complaints & account edits; `booking_ref + phone` strictly single-booking read-only; safe walk-in loyalty claim flow prevents phone-guessing impersonation. OWASP Top 10 (SQLi, XSS, CSRF, SSRF, IDOR, mass assignment, CVEs), HTTPS/HSTS, `CSP`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, strict CORS, `HttpOnly`/`SameSite` cookies, PII/secret scrubbing in logs/Sentry. **NDPA 2023:** Privacy Notice, granular consents (reminders, nudges, photos, testimonials + revocation, **Kids/Family parental consent**, **third-party referral phone lawful basis / no marketing**), concrete retention/auto-purge schedule, DSAR workflow (preserving financial ledger), **72h NDPC breach runbook + owner**, **NDPC registration / DPO applicability**, and **cross-border transfer assessment**.

### WS-10: Design System & `"Anti-Vibe-Coded"` UI/UX
- **Gate:** Gate 1 (Tokens) → Gate 3 (Built UI) · **Refs:** Sec 2, 15
- **Checks:** Design tokens defined once (colours, spacing, type scale, radii, shadows, easing); navy/gold/white + neutrals only (**0** purple gradients, **0** hero sparkles/emojis, **0** glowing hovers); **WCAG 2.1 AA contrast** (`≥ 4.5:1` body, `≥ 3.0:1` large/UI — verify darkened gold text on white!); consistent weight pairing; **2–3 border-radius tokens max**, **2–4px hover lift max**, proportional icons, **0** dead links/icons; purposeful `cubic-bezier` easing + stagger + **`prefers-reduced-motion`**; async loading states, button progress/double-submit lock, functional toggles/carousels, **skeleton screens** on bookings/catalogue/admin lists, empty/error/offline states; clean copy (no em-dash overuse, no clichés like *"Launch faster"* / *"Build your dreams"* / *"Create without limits"*, real prices & permissioned quotes only); keyboard nav, focus rings, `alt` text, accessible labels.

### WS-11: Performance, Mobile/Browser Matrix & Disaster Recovery
- **Gate:** Gate 3 → Gate 4 · **Refs:** Cover, Sec 3, 11, 15, `C-12f`, `V18-05`
- **Checks:** Budget Android Chrome (`360×640`/`360×800`), modern Android Chrome, **iOS Safari** (camera/HEIC/`getUserMedia`/`100dvh`), front-desk tablet, desktop Chrome/Edge/Firefox. Throttled 4G/3G Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`), WebP/AVIF thumbnails, lazy load, dropped-network retry UX. PWA check if approved (manifest, icons, `"last synced"` offline card caveat). Queue/cron resilience (`T-30`/`T-15`, nudges, expiry, Paystack reconciler) + dead-letter alerts. Daily encrypted DB + storage backups, defined RPO/RTO, **1 tested staging restore drill**.

### WS-12: Commercial, Legal, Compliance & Third-Party Readiness
- **Gate:** Gate 0 → Gate 4 · **Refs:** Cover, Sec 13, 14, 17 (`C-12f`, `CAT-05`–`CAT-07`)
- **Checks:** Client-owned domain, hosting, DNS, auto-renew TLS, uptime alerts, recurring-cost owner; custom-domain transactional ESP (`SPF`, `DKIM`, `DMARC` pass) instead of personal Gmail SMTP; WhatsApp Business API / SMS templates & cost budget; Paystack live KYC, settlement account, live webhook URL, receipt format, dispute inbox; live policy pages (Terms, NDPA Privacy, Booking/Cancel/No-Show, Club/Refund, Gift Card/Expiry, Complaint SLA); regulated items (`Smirnoff Ice` 18+/exclude, **all 6 tattoos**, `Microblading`, `Pregnancy massage`, `Teeth braces/whitening`); signed photo/testimonial releases.

---

## 7. Critical End-to-End Test Matrix (18 Scenarios)

| ID | Scenario | Expected Result | Domain |
| :--- | :--- | :--- | :--- |
| **E2E-01** | Two users book same staff & `14:00` slot simultaneously | 1 succeeds w/ opaque ref; 2nd gets conflict + alt slots | WS-03 |
| **E2E-02** | Female hair booking: iPhone HEIC + 15MB PNG + disguised `.php.jpg` | Valid compresses/previews/replaces/removes; `.php.jpg` blocked; admin lightbox uses expiring signed URL | WS-03 / WS-09 |
| **E2E-03** | Female books `Bikini waxing` or `Teeth whitening` | Hairstyle name/photo prompt **not** forced on non-hair service | WS-02 / WS-03 |
| **E2E-04** | Booking made `T-20m`; another cancelled post-booking | `T-20m` skips `T-30`, fires `T-15` once; cancelled fires `0` reminders | WS-03 |
| **E2E-05** | Tamper club paywall POST `amount` → `₦100`; spoof `?reference=paid` | Server charges exact DB kobo; unverified redirect does **not** activate | WS-04 |
| **E2E-06** | Paystack webhook + callback race; replay webhook 5× | Exactly `1` membership, `1` payment, `1` digital card, `1` email, `1` print job | WS-04 |
| **E2E-07** | Forged `x-paystack-signature`; delayed transfer; refund/dispute | Forged = `401`; delayed transfer activates; dispute flags/suspends per policy | WS-04 |
| **E2E-08** | In-salon club join (cash/POS/transfer) | Instant digital card, print flag, unified Paystack + in-salon report | WS-04 / WS-08 |
| **E2E-09** | Walk-in 10 unisex visits (incl. 1 cancel + qualifying female braid) | Cancel = `0` stamps; female counts equally; Visit 5 = half price; Visit 10 = free service | WS-05 |
| **E2E-10** | Customer photographs counter QR & scans from home | `0` stamps without staff confirmation / dynamic single-use till token | WS-05 |
| **E2E-11** | Friend referred as `0814...` + `+234814...` + self-referral | Duplicate & self blocked; 5th paid referral awaits staff approval w/ reason | WS-05 |
| **E2E-12** | Two tills redeem same gift card simultaneously; expired card scanned | 1 succeeds, 2nd fails `"Already redeemed"`; expired blocked (WAT) | WS-06 |
| **E2E-13** | Lost club card replaced; old printed QR scanned at till | Red `"Deactivated / Replaced"` alert; new QR loads member | WS-06 |
| **E2E-14** | Complaint names `Stylist A`; `Stylist A` & `Front Desk` attempt tamper | `Stylist A` = `403` on view/notes/reply/edit/assign/close/delete; `Front Desk` cannot delete/close/archive; SLA highlights overdue | WS-07 / WS-08 |
| **E2E-15** | Admin edits service price `₦5,000` → `₦7,000` | Past booking/report stays `₦5,000`; new booking shows `₦7,000` | WS-03 / WS-08 |
| **E2E-16** | `booking_ref + phone` hijack attempt & fake walk-in stamp claim | Single-booking read-only only; account/cards/complaints blocked without OTP/email; fake claim blocked | WS-09 |
| **E2E-17** | Gate 4 Paystack live smoke test (`1` charge + webhook + refund) | Exact kobo, instant activation, clean refund reversal, zero test-data bleed | WS-04 / WS-12 |
| **E2E-18** | Kids booking w/o parent consent; referral phone marketing check; expired signed photo URL; revoked testimonial | Kids blocked w/o guardian consent; referral phone excluded from marketing; expired URL = `403`; revoked testimonial removed live | WS-07 / WS-09 |

---

## 8. Phased Schedule & Top Risks Register

### 8.1 Relative Phases
| Phase | Timing | Activities | Exit Gate |
| :--- | :--- | :--- | :--- |
| **1. Gate 0 Sign-Off** | Pre-Sprint 1 | Freeze `C-01`–`C-12`, sign `C-13`–`C-15`, split rows & `CAT-01`–`CAT-15`; fix `V18-01`–`04`, `V18-07` | **Gate 0 Signed** |
| **2. Tech Specs & Design** | Sprint 1 | Lock ADRs (`V18-05`), WS-08 RBAC, state machine, Paystack spec, NDPA pack, Figma tokens & unisex wireframes | **Gate 1 Signed** |
| **3. Build & Security QA** | Staging | Run WS-03–WS-09, `E2E-01`–`E2E-16`, `E2E-18`, SAST/DAST/RBAC 403, Paystack test suite | **Gate 2 Passed** (`0` P0) |
| **4. UAT, Design & Print** | Pre-launch | Unisex audit, Sec 15 check, device/3G matrix, physical proof scans, restore drill, client UAT | **Gate 3 Passed** (`0` P0/P1) |
| **5. Launch & Hypercare** | Go-Live + 14d | Paystack live swap + `E2E-17`, DNS/ESP pass, Day-1/7/14 ledger & complaint audit | **Gate 4 Closed** |

### 8.2 Top Risks
| Risk | Likelihood | Impact | Mitigation | Owner |
| :--- | :---: | :---: | :--- | :--- |
| Original `C-06`/`C-09` questions stay un-decided due to ID collision | **High** | **High** | Append `C-13`–`C-15` in Table `17.1` before coding | Product / BA |
| Printing cards before `C-03` (3 clauses vs 5 referrals) signed | High | Critical | Hard print-vendor hold until `C-03` signed & proof scanned | Client / Ops |
| Paystack double-activation, kobo bug, or forged raw-body webhook | Medium | Critical | Shared server-side kobo/HMAC/idempotent layer (`WS-04`) | Tech Lead |
| Static QR self-scan farming / paper-vs-digital double claims | High | High | Single DB ledger + staff-confirmed/dynamic single-use token | Tech Lead / Ops |
| Unresolved `CAT-01`–`CAT-15` (`Smirnoff Ice`, `Teeth braces`, tattoos, `dry pedicure`) | High | High | Client/legal sign-off pre-seed | Client / Legal |
| Hairstyle photo PII leak or iPhone HEIC upload failure | Medium | High | EXIF strip, magic-byte/HEIC pipeline, expiring signed URLs | Tech Lead / Sec |
| Named staff altering/viewing complaints via weak RBAC | Medium | High | `named_staff_id` API `403` firewall + MFA + append-only log | Tech Lead / QA |

---

## 9. Strictly Reconciled Go / No-Go Scorecard

*Each `V18-xx` finding is counted once under its primary owner domain.*

| Domain | Open P0 | Open P1 | Open P2 | Open P3 | Status | Reviewer & Date |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **WS-01** PRD Baseline & Register | 1 (`V18-01`) | 1 (`V18-02`) | 1 (`V18-06`) | 1 (`V18-07`) | **Hold (Gate 0)** | |
| **WS-02** Brand & Unisex Equity | 0 | 0 | 0 | 0 | Pending Gate 0/3 | |
| **WS-03** Booking, Catalogue & Upload | 0 | 1 (`V18-04`) | 0 | 0 | Pending Gate 0/2 | |
| **WS-04** Club, In-Salon & Paystack | 0 | 0 | 1 (`V18-05`*) | 0 | Pending Gate 1/2 | |
| **WS-05** Loyalty, Referrals & QR | 0 | 0 | 0 | 0 | Pending Gate 0/2 | |
| **WS-06** Gift Cards & Print QA | 0 | 0 | 0 | 0 | Pending Gate 0/3 | |
| **WS-07** Complaints & Fairness | 0 | 0 | 0 | 0 | Pending Gate 1/2 | |
| **WS-08** Admin, RBAC & Reports | 0 | 1 (`V18-03`) | 0 | 0 | Pending Gate 1/2 | |
| **WS-09** Auth, Security & NDPA 2023 | 0 | 0 | 0 | 0 | Pending Gate 1/2 | |
| **WS-10** Design System (Sec 15) | 0 | 0 | 0 | 0 | Pending Gate 1/3 | |
| **WS-11** Perf, Devices & DR | 0 | 0 | 0 | 0 | Pending Gate 3 | |
| **WS-12** Legal, ESP & Ops | 0 | 0 | 0 | 0 | Pending Gate 0/4 | |
| **Total Tracked `V18` Findings** | **1** | **3** | **2** | **1** | **7 Total** | |

*\*`V18-05` (Gate 1 ADR edge clauses) is owned under WS-04 and also informs WS-03, WS-06, and WS-11.*

**Final Sign-Off:** `☐ Gate 0 (Signed Register)` · `☐ Gate 1 (ADRs & Design)` · `☐ Card Print Approval` · `☐ Gate 4 (Live Launch)` · `☐ Hold`
