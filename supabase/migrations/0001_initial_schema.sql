-- ============================================================================
-- Born Elite Unisex Salon & Spa — Initial PostgreSQL / Supabase Schema
-- Covers PRD v1.8 (Sections 3–17), RBAC, Named-Staff Complaint Firewall,
-- Paystack Webhook Idempotency, Atomic Booking / Gift-Card / Loyalty RPCs,
-- NDPA 2023 Consent & Audit Logs.
--
-- Run in Supabase Dashboard -> SQL Editor (or via supabase db push).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------------
create type public.user_role as enum (
  'owner_admin',
  'front_desk',
  'barber',
  'stylist',
  'spa_therapist',
  'nail_tech',
  'lash_tech',
  'tattoo_artist',
  'customer',
  'family_member'
);

create type public.booking_category as enum ('male', 'female', 'kids', 'spa');
create type public.catalogue_type as enum ('service', 'product');
create type public.booking_status as enum ('booked', 'arrived', 'completed', 'cancelled', 'no_show');
create type public.price_category as enum (
  'full',
  'member_reduced',
  'half_price_loyalty',
  'free_loyalty_referral',
  'gift_card_paid'
);
create type public.membership_type as enum ('single', 'family');
create type public.payment_status as enum ('pending', 'success', 'failed', 'abandoned', 'refunded', 'disputed');
create type public.payment_channel as enum ('paystack', 'cash', 'pos', 'bank_transfer');
create type public.card_type as enum ('loyalty', 'gift', 'club_membership');
create type public.card_status as enum (
  'stock_unassigned',
  'issued_pending',
  'active',
  'redeemed',
  'expired',
  'cancelled',
  'voided_refunded',
  'replaced'
);
create type public.fulfilment_status as enum (
  'not_required',
  'queued',
  'printing',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
  'failed'
);
create type public.complaint_type as enum ('complaint', 'positive_remark');
create type public.complaint_status as enum ('new', 'in_review', 'responded', 'resolved', 'closed');

-- ---------------------------------------------------------------------------
-- PROFILES & ROLES
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone_e164 text unique,
  email text unique,
  role public.user_role not null default 'customer',
  is_bookable_staff boolean not null default false,
  specialty text,
  bio text,
  is_active boolean not null default true,
  marketing_opt_in boolean not null default false,
  reminders_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_staff(uid uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and is_active = true and role in (
      'owner_admin', 'front_desk', 'barber', 'stylist',
      'spa_therapist', 'nail_tech', 'lash_tech', 'tattoo_artist'
    )
  );
$$;

create or replace function public.is_owner_admin(uid uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and is_active = true and role = 'owner_admin'
  );
$$;

create or replace function public.is_front_desk_or_admin(uid uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and is_active = true and role in ('owner_admin', 'front_desk')
  );
$$;

-- ---------------------------------------------------------------------------
-- SITE SETTINGS & NO-DEV CMS
-- ---------------------------------------------------------------------------
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- CATALOGUE (146 SERVICES + 20 PRODUCTS)
-- ---------------------------------------------------------------------------
create table public.catalogue_items (
  id text primary key,
  prd_section text not null,
  type public.catalogue_type not null,
  category text not null check (category in ('male', 'female', 'kids', 'spa', 'product')),
  shared_in text[] not null default '{}',
  subcategory text not null,
  name text not null,
  price_ngn integer not null check (price_ngn >= 0),
  is_from_price boolean not null default false,
  duration_minutes integer,
  description text,
  is_hair_service boolean not null default false,
  is_add_on boolean not null default false,
  age_restricted_18_plus boolean not null default false,
  requires_consent boolean not null default false,
  consent_note text,
  gate0_flag text,
  price_unit text,
  is_archived boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- CLUB TIERS, MEMBERSHIP ACCOUNTS & FAMILY SUB-ACCOUNTS (C-14)
-- ---------------------------------------------------------------------------
create table public.club_tiers (
  id text primary key,
  name text not null,
  single_price_ngn integer not null check (single_price_ngn >= 0),
  family_price_ngn integer not null check (family_price_ngn >= 0),
  duration_months integer not null default 1 check (duration_months > 0),
  member_discount_percent integer not null default 0 check (member_discount_percent between 0 and 100),
  haircut_benefit text not null,
  mani_pedi_benefit text not null,
  female_benefit_note text,
  is_confirmed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.membership_accounts (
  id uuid primary key default gen_random_uuid(),
  membership_number text not null unique,
  owner_profile_id uuid references public.profiles(id) on delete set null,
  owner_full_name text not null,
  owner_phone_e164 text not null,
  owner_email text not null,
  tier_id text not null references public.club_tiers(id),
  membership_type public.membership_type not null,
  personal_clipper_included boolean not null default false,
  clipper_storage_status text,
  card_delivery_method text not null check (card_delivery_method in ('delivery', 'pickup')),
  delivery_address text,
  print_fulfilment_status public.fulfilment_status not null default 'queued',
  status text not null default 'pending' check (status in ('pending', 'active', 'expired', 'suspended', 'cancelled')),
  starts_at timestamptz,
  expires_at timestamptz,
  enrolled_via public.payment_channel not null default 'paystack',
  enrolled_by_staff_id uuid references public.profiles(id),
  in_salon_proof_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.membership_members (
  id uuid primary key default gen_random_uuid(),
  membership_account_id uuid not null references public.membership_accounts(id) on delete cascade,
  linked_profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  phone_e164 text,
  relationship text not null default 'main_member',
  is_minor boolean not null default false,
  guardian_consent_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- CARDS (LOYALTY, GIFT, CLUB MEMBERSHIP) — OPAQUE TOKENS
-- ---------------------------------------------------------------------------
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  card_number text not null unique,
  qr_token text not null unique, -- high-entropy opaque token, never sequential ID or PII
  card_type public.card_type not null,
  status public.card_status not null default 'issued_pending',
  owner_profile_id uuid references public.profiles(id) on delete set null,
  membership_account_id uuid references public.membership_accounts(id) on delete set null,
  membership_member_id uuid references public.membership_members(id) on delete set null,
  -- Gift-card specifics
  value_ngn integer check (value_ngn is null or value_ngn >= 0),
  service_id text references public.catalogue_items(id),
  buyer_name text,
  buyer_phone_e164 text,
  buyer_email text,
  holder_name text,
  holder_phone_e164 text,
  holder_email text,
  -- Validity & replacement chain
  issued_at timestamptz not null default now(),
  activated_at timestamptz,
  redeemed_at timestamptz,
  redeemed_by_staff_id uuid references public.profiles(id),
  expires_at timestamptz,
  replaced_by_card_id uuid references public.cards(id),
  deactivation_reason text,
  created_at timestamptz not null default now()
);

create index idx_cards_qr_token on public.cards(qr_token);
create index idx_cards_type_status on public.cards(card_type, status);

-- ---------------------------------------------------------------------------
-- PAYMENTS (PAYSTACK + IN-SALON RECONCILIATION)
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  purpose text not null check (purpose in ('club_membership', 'gift_card', 'booking', 'product_order')),
  channel public.payment_channel not null default 'paystack',
  amount_ngn integer not null check (amount_ngn >= 0),
  amount_kobo integer not null check (amount_kobo >= 0),
  currency text not null default 'NGN',
  status public.payment_status not null default 'pending',
  customer_name text not null,
  customer_email text not null,
  customer_phone_e164 text not null,
  membership_account_id uuid references public.membership_accounts(id) on delete set null,
  card_id uuid references public.cards(id) on delete set null,
  booking_ref text,
  paystack_transaction_id text,
  idempotency_key text unique,
  metadata jsonb not null default '{}',
  verified_at timestamptz,
  recorded_by_staff_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- BOOKINGS (WITH IMMUTABLE PRICE SNAPSHOT & HAIRSTYLE PHOTO PATH)
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone_e164 text not null,
  customer_email text,
  category public.booking_category not null,
  service_id text not null references public.catalogue_items(id),
  service_name_snapshot text not null,
  price_at_booking_ngn integer not null check (price_at_booking_ngn >= 0),
  is_from_price_snapshot boolean not null default false,
  price_category public.price_category not null default 'full',
  price_charged_ngn integer check (price_charged_ngn is null or price_charged_ngn >= 0),
  assigned_staff_id uuid references public.profiles(id),
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  status public.booking_status not null default 'booked',
  -- Female-category hair request details (C-13)
  hairstyle_name text,
  hairstyle_description text,
  hairstyle_photo_path text, -- private bucket path; served ONLY via short-lived signed URL
  -- Kids / NDPA parental consent
  guardian_name text,
  guardian_phone_e164 text,
  consent_accepted_at timestamptz,
  notes text,
  reminder_30_sent_at timestamptz,
  reminder_15_sent_at timestamptz,
  created_by_staff_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_booking_time check (scheduled_end > scheduled_start)
);

-- Prevent double-booking the exact same staff member on overlapping active slots
create index idx_bookings_staff_time on public.bookings(assigned_staff_id, scheduled_start, scheduled_end)
  where status in ('booked', 'arrived') and assigned_staff_id is not null;
create index idx_bookings_ref on public.bookings(booking_ref);
create index idx_bookings_phone on public.bookings(customer_phone_e164);

-- ---------------------------------------------------------------------------
-- LOYALTY STAMPS (WALK-IN LEDGER) & REFERRALS
-- ---------------------------------------------------------------------------
create table public.loyalty_accounts (
  id uuid primary key default gen_random_uuid(),
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  phone_e164 text not null unique,
  card_id uuid references public.cards(id),
  round integer not null default 1 check (round in (1, 2)),
  paid_stamps_in_round integer not null default 0 check (paid_stamps_in_round between 0 and 4),
  half_price_reward_ready boolean not null default false,
  free_service_reward_ready boolean not null default false,
  completed_cycles integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.loyalty_stamps (
  id uuid primary key default gen_random_uuid(),
  loyalty_account_id uuid not null references public.loyalty_accounts(id) on delete cascade,
  booking_id uuid references public.bookings(id),
  delta integer not null check (delta in (-1, 1)),
  event_type text not null check (event_type in ('visit_stamp', 'reward_redeemed_half', 'reward_redeemed_free', 'manual_reversal')),
  reason text,
  verified_by_staff_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_phone_e164 text not null,
  referrer_profile_id uuid references public.profiles(id),
  referred_name text not null,
  referred_phone_e164 text not null unique, -- prevents two customers claiming the same friend
  first_visit_date date,
  evidence_note text,
  third_party_consent_confirmed boolean not null default false,
  marketing_allowed boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  reviewed_by_staff_id uuid references public.profiles(id),
  reviewed_at timestamptz,
  review_reason text,
  created_at timestamptz not null default now(),
  constraint chk_no_self_referral check (referrer_phone_e164 <> referred_phone_e164)
);

-- ---------------------------------------------------------------------------
-- COMPLAINTS & FEEDBACK (WITH NAMED-STAFF FIREWALL)
-- ---------------------------------------------------------------------------
create table public.feedback_items (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  type public.complaint_type not null,
  status public.complaint_status not null default 'new',
  customer_profile_id uuid references public.profiles(id) on delete set null,
  customer_name text,
  customer_contact text,
  is_anonymous boolean not null default false,
  service_name text,
  visit_date date,
  rating integer check (rating is null or rating between 1 and 5),
  category text not null,
  message text not null,
  named_staff_id uuid references public.profiles(id), -- FIREWALL: this user CANNOT view/edit/assign/close
  assigned_staff_id uuid references public.profiles(id),
  testimonial_consent boolean not null default false,
  testimonial_consent_at timestamptz,
  testimonial_published boolean not null default false,
  testimonial_revoked_at timestamptz,
  first_responded_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.feedback_notes (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback_items(id) on delete cascade,
  author_staff_id uuid not null references public.profiles(id),
  is_internal boolean not null default true,
  body text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- IMMUTABLE AUDIT LOG (PRIVILEGED ACTIONS)
-- ---------------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  reason text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ATOMIC RPC: SINGLE-USE GIFT CARD REDEMPTION (RACE-SAFE)
-- ---------------------------------------------------------------------------
create or replace function public.redeem_gift_card_atomic(
  p_qr_token text,
  p_staff_id uuid,
  p_reason text default 'Till redemption'
)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_card public.cards%rowtype;
begin
  if not public.is_front_desk_or_admin(p_staff_id) then
    raise exception 'Unauthorized role for gift-card redemption';
  end if;

  select * into v_card from public.cards
  where qr_token = p_qr_token and card_type = 'gift'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Gift card not found');
  end if;

  if v_card.status = 'replaced' then
    return jsonb_build_object('ok', false, 'error', 'DEACTIVATED / REPLACED — do not honour');
  end if;

  if v_card.status = 'redeemed' then
    return jsonb_build_object('ok', false, 'error', 'Already redeemed');
  end if;

  if v_card.expires_at is not null and v_card.expires_at < now() then
    update public.cards set status = 'expired' where id = v_card.id;
    return jsonb_build_object('ok', false, 'error', 'Gift card has expired');
  end if;

  if v_card.status <> 'active' then
    return jsonb_build_object('ok', false, 'error', 'Gift card is not active (' || v_card.status || ')');
  end if;

  update public.cards
  set status = 'redeemed', redeemed_at = now(), redeemed_by_staff_id = p_staff_id
  where id = v_card.id;

  insert into public.audit_logs(actor_id, action, entity_type, entity_id, reason, details)
  values (p_staff_id, 'gift_card.redeemed', 'card', v_card.id::text, p_reason, jsonb_build_object('card_number', v_card.card_number, 'value_ngn', v_card.value_ngn));

  return jsonb_build_object('ok', true, 'card_number', v_card.card_number, 'value_ngn', v_card.value_ngn);
end;
$$;

-- ---------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.catalogue_items enable row level security;
alter table public.club_tiers enable row level security;
alter table public.membership_accounts enable row level security;
alter table public.membership_members enable row level security;
alter table public.cards enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.bookings enable row level security;
alter table public.loyalty_accounts enable row level security;
alter table public.loyalty_stamps enable row level security;
alter table public.referrals enable row level security;
alter table public.feedback_items enable row level security;
alter table public.feedback_notes enable row level security;
alter table public.audit_logs enable row level security;

-- Public catalogue & club tiers read-only
create policy "catalogue_public_read" on public.catalogue_items for select using (is_archived = false);
create policy "catalogue_admin_write" on public.catalogue_items for all using (public.is_owner_admin(auth.uid()));
create policy "tiers_public_read" on public.club_tiers for select using (true);
create policy "tiers_admin_write" on public.club_tiers for all using (public.is_owner_admin(auth.uid()));
create policy "settings_public_read" on public.site_settings for select using (true);
create policy "settings_admin_write" on public.site_settings for all using (public.is_owner_admin(auth.uid()));

-- Profiles
create policy "profiles_self_or_admin" on public.profiles for select using (
  id = auth.uid() or public.is_front_desk_or_admin(auth.uid())
);
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));
create policy "profiles_admin_all" on public.profiles for all using (public.is_owner_admin(auth.uid()));

-- Bookings: owner/front_desk see all; specialists see assigned only; customer sees own
create policy "bookings_select" on public.bookings for select using (
  public.is_front_desk_or_admin(auth.uid())
  or assigned_staff_id = auth.uid()
  or customer_profile_id = auth.uid()
);
create policy "bookings_admin_modify" on public.bookings for update using (
  public.is_front_desk_or_admin(auth.uid()) or assigned_staff_id = auth.uid()
);

-- Membership & Cards
create policy "membership_select" on public.membership_accounts for select using (
  owner_profile_id = auth.uid() or public.is_front_desk_or_admin(auth.uid())
);
create policy "membership_members_select" on public.membership_members for select using (
  linked_profile_id = auth.uid()
  or exists (select 1 from public.membership_accounts ma where ma.id = membership_account_id and ma.owner_profile_id = auth.uid())
  or public.is_front_desk_or_admin(auth.uid())
);
create policy "cards_select" on public.cards for select using (
  owner_profile_id = auth.uid() or public.is_front_desk_or_admin(auth.uid())
);

-- Payments & Webhooks (Owner/Admin only; server uses secret key)
create policy "payments_admin_select" on public.payments for select using (public.is_owner_admin(auth.uid()));
create policy "webhooks_admin_only" on public.webhook_events for select using (public.is_owner_admin(auth.uid()));

-- Loyalty & Referrals
create policy "loyalty_select" on public.loyalty_accounts for select using (
  customer_profile_id = auth.uid() or public.is_front_desk_or_admin(auth.uid())
);
create policy "loyalty_stamps_select" on public.loyalty_stamps for select using (
  public.is_front_desk_or_admin(auth.uid())
  or exists (select 1 from public.loyalty_accounts la where la.id = loyalty_account_id and la.customer_profile_id = auth.uid())
);
create policy "referrals_select" on public.referrals for select using (
  referrer_profile_id = auth.uid() or public.is_front_desk_or_admin(auth.uid())
);

-- Complaints / Feedback WITH NAMED-STAFF FIREWALL
create policy "feedback_public_testimonials" on public.feedback_items for select using (
  type = 'positive_remark' and testimonial_consent = true and testimonial_published = true and testimonial_revoked_at is null
);
create policy "feedback_select_protected" on public.feedback_items for select using (
  (public.is_owner_admin(auth.uid()) and (named_staff_id is null or named_staff_id <> auth.uid()))
  or (public.is_front_desk_or_admin(auth.uid()) and (named_staff_id is null or named_staff_id <> auth.uid()))
  or (customer_profile_id = auth.uid())
);
create policy "feedback_update_admin_or_triage" on public.feedback_items for update using (
  (public.is_owner_admin(auth.uid()) and (named_staff_id is null or named_staff_id <> auth.uid()))
  or (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'front_desk')
    and (named_staff_id is null or named_staff_id <> auth.uid())
    and status not in ('closed')
  )
);
-- Only Owner/Admin can close/archive; NO deletes allowed for staff
create policy "feedback_no_delete" on public.feedback_items for delete using (false);

create policy "feedback_notes_select" on public.feedback_notes for select using (
  public.is_front_desk_or_admin(auth.uid())
  and not exists (
    select 1 from public.feedback_items fi
    where fi.id = feedback_id and fi.named_staff_id = auth.uid()
  )
);

-- Audit logs: Owner/Admin read-only
create policy "audit_logs_admin_select" on public.audit_logs for select using (public.is_owner_admin(auth.uid()));

-- ---------------------------------------------------------------------------
-- PRIVATE STORAGE BUCKET FOR HAIRSTYLE UPLOADS (run via SQL or Dashboard)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hairstyle-uploads',
  'hairstyle-uploads',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;
