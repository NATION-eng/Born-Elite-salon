import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  CATALOGUE,
  getCatalogueItemById,
  type BookingCategory,
  type CatalogueItem,
} from "./catalogue";
import { BRAND, GATE0_DEFAULTS } from "./config";
import {
  computeShortHmacTag,
  getInHouseSalonQrToken,
  verifyInHouseSalonQrToken,
} from "./auth";
import { getSupabaseAdmin } from "./supabase/admin";
import {
  INITIAL_STAFF,
  type BookingRecord,
  type CardRecord,
  type ClubTierRecord,
  type DynamicTillToken,
  type FeedbackRecord,
  type LoyaltyAccountRecord,
  type LoyaltyVoucher,
  type MembershipAccountRecord,
  type PaymentRecord,
  type ReferralRecord,
  type StaffRole,
  type StoreState,
} from "./types";
import {
  generateOpaqueRef,
  ngnToKobo,
  normalizeNgPhone,
} from "./utils";

export * from "./types";

const IS_SERVERLESS_FS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const STORE_FILE = IS_SERVERLESS_FS
  ? path.join(os.tmpdir(), "born-elite-data", "store.json")
  : path.join(process.cwd(), ".data", "store.json");

declare global {
  var __bornEliteMemoryStore: StoreState | undefined;
}

function createInitialState(): StoreState {
  return {
    staff: INITIAL_STAFF,
    catalogue: CATALOGUE.map((item) => ({ ...item })),
    clubTiers: GATE0_DEFAULTS.clubTiers.map((t) => ({ ...t })),
    bookings: [],
    memberships: [],
    cards: [],
    payments: [],
    processedWebhookEvents: [],
    loyaltyAccounts: [],
    tillTokens: [],
    referrals: [],
    feedback: [],
    auditLogs: [],
    settings: {
      address: BRAND.address,
      openingHours: BRAND.openingHours.map((h) => ({ ...h })),
      electronicLoyaltyEnabled: GATE0_DEFAULTS.electronicLoyaltyEnabled,
      onlineNonClubEarnsLoyalty: GATE0_DEFAULTS.onlineNonClubEarnsLoyalty,
      personalClipperPriceNgn: GATE0_DEFAULTS.personalClipperPriceNgn,
      cardDeliveryFeeNgn: GATE0_DEFAULTS.cardDeliveryFeeNgn,
      maxFamilyMembers: GATE0_DEFAULTS.maxFamilyMembers,
      giftCardValidityDays: GATE0_DEFAULTS.giftCardDefaultValidityDays,
      complaintFirstResponseSlaHours: GATE0_DEFAULTS.complaintFirstResponseSlaHours,
      complaintEscalationHours: GATE0_DEFAULTS.complaintEscalationHours,
      productOrdersInApp: true,
      inHouseLoyaltyQrNonce: "BE2026",
    },
  };
}

let writeMutex: Promise<void> = Promise.resolve();

async function tryPersistStore(state: StoreState): Promise<void> {
  globalThis.__bornEliteMemoryStore = state;
  try {
    await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Graceful fallback when running on read-only serverless filesystems;
    // state remains safely cached in memory for the lifetime of the worker.
  }
}

async function readStore(): Promise<StoreState> {
  if (globalThis.__bornEliteMemoryStore) {
    return globalThis.__bornEliteMemoryStore;
  }
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed.catalogue || parsed.catalogue.length === 0) {
      parsed.catalogue = CATALOGUE.map((item) => ({ ...item }));
    }
    globalThis.__bornEliteMemoryStore = parsed;
    return parsed;
  } catch {
    const fresh = createInitialState();
    await tryPersistStore(fresh);
    return fresh;
  }
}

async function mutateStore<T>(fn: (state: StoreState) => Promise<T> | T): Promise<T> {
  let result!: T;
  const run = async () => {
    const state = await readStore();
    result = await fn(state);
    await tryPersistStore(state);
  };
  writeMutex = writeMutex.then(run, run);
  await writeMutex;
  return result;
}

export function getDataBackendInfo(): {
  mode: "supabase_live" | "local_dev_store";
  supabaseUrlConfigured: boolean;
  supabaseKeysConfigured: boolean;
} {
  const admin = getSupabaseAdmin();
  return {
    mode: admin ? "supabase_live" : "local_dev_store",
    supabaseUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseKeysConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
        process.env.SUPABASE_SECRET_KEY
    ),
  };
}

function appendAudit(
  state: StoreState,
  actorId: string,
  actorName: string,
  action: string,
  entityType: string,
  entityId: string,
  reason?: string,
  details: Record<string, unknown> = {}
) {
  state.auditLogs.unshift({
    id: crypto.randomUUID(),
    actorId,
    actorName,
    action,
    entityType,
    entityId,
    reason,
    details,
    createdAt: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------------------
// PUBLIC READS (CATALOGUE, SETTINGS, TIERS, TESTIMONIALS)
// ---------------------------------------------------------------------------
export async function getPublicBootstrap() {
  const state = await readStore();
  const approvedTestimonials = state.feedback
    .filter(
      (f) =>
        f.type === "positive_remark" &&
        f.testimonialConsent &&
        f.testimonialPublished &&
        !f.testimonialRevokedAt
    )
    .map((f) => ({
      id: f.id,
      customerName: f.isAnonymous ? "Verified Client" : f.customerName,
      serviceName: f.serviceName,
      rating: f.rating,
      message: f.message,
      createdAt: f.createdAt,
    }));

  return {
    catalogue: state.catalogue,
    clubTiers: state.clubTiers,
    staff: state.staff.filter((s) => s.isBookable),
    settings: state.settings,
    testimonials: approvedTestimonials,
    backend: getDataBackendInfo(),
  };
}

// ---------------------------------------------------------------------------
// BOOKINGS
// ---------------------------------------------------------------------------
export async function createBooking(input: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  category: BookingCategory;
  serviceId: string;
  addOnIds?: string[];
  assignedStaffId?: string;
  scheduledStartIso: string;
  priceCategory?: BookingRecord["priceCategory"];
  hairstyleName?: string;
  hairstyleDescription?: string;
  hairstylePhotoPath?: string;
  guardianName?: string;
  guardianPhone?: string;
  notes?: string;
}): Promise<BookingRecord> {
  return mutateStore(async (state) => {
    const service =
      state.catalogue.find((c) => c.id === input.serviceId) ??
      getCatalogueItemById(input.serviceId);
    if (!service || service.type !== "service") {
      throw new Error("Selected service was not found in the catalogue.");
    }

    const addOns = (input.addOnIds ?? [])
      .map((id) => state.catalogue.find((c) => c.id === id))
      .filter((x): x is CatalogueItem => Boolean(x));

    const durationMins =
      (service.durationMinutes ?? 45) +
      addOns.reduce((sum, a) => sum + (a.durationMinutes ?? 15), 0);

    const start = new Date(input.scheduledStartIso);
    if (Number.isNaN(start.getTime())) {
      throw new Error("Invalid appointment date or time.");
    }
    const nowMs = Date.now();
    if (start.getTime() < nowMs + 10 * 60_000) {
      throw new Error("Pick a future date and time. Bookings cannot be made in the past.");
    }
    if (start.getTime() > nowMs + 90 * 86_400_000) {
      throw new Error("Bookings can be made up to 90 days ahead.");
    }
    const end = new Date(start.getTime() + durationMins * 60_000);

    const staff = input.assignedStaffId
      ? state.staff.find((s) => s.id === input.assignedStaffId && s.isBookable)
      : undefined;

    if (staff) {
      const conflict = state.bookings.find((b) => {
        if (b.assignedStaffId !== staff.id) return false;
        if (b.status !== "booked" && b.status !== "arrived") return false;
        const bStart = new Date(b.scheduledStart).getTime();
        const bEnd = new Date(b.scheduledEnd).getTime();
        return start.getTime() < bEnd && end.getTime() > bStart;
      });
      if (conflict) {
        throw new Error(
          `${staff.name} already has an appointment during that slot. Please select another time or stylist.`
        );
      }
    }

    const phoneE164 = normalizeNgPhone(input.customerPhone);
    const totalNgn =
      service.priceNgn + addOns.reduce((sum, a) => sum + a.priceNgn, 0);

    // Check active membership to determine reduced pricing eligibility
    const activeMembership = state.memberships.find(
      (m) =>
        m.status === "active" &&
        (m.phoneE164 === phoneE164 ||
          m.members.some((mem) => mem.phoneE164 === phoneE164))
    );
    const tier = activeMembership
      ? state.clubTiers.find((t) => t.id === activeMembership.tierId)
      : undefined;

    const effectiveCategory: BookingRecord["priceCategory"] =
      input.priceCategory ??
      (activeMembership ? "member_reduced" : "full");

    let priceChargedNgn = totalNgn;
    if (effectiveCategory === "member_reduced" && tier) {
      priceChargedNgn = Math.round(
        totalNgn * (1 - tier.memberDiscountPercent / 100)
      );
    } else if (effectiveCategory === "half_price_loyalty") {
      priceChargedNgn = Math.round(totalNgn * 0.5);
    } else if (effectiveCategory === "free_loyalty_referral") {
      priceChargedNgn = 0;
    }

    const record: BookingRecord = {
      id: crypto.randomUUID(),
      bookingRef: generateOpaqueRef("BE-BK"),
      customerName: input.customerName.trim(),
      customerPhoneE164: phoneE164,
      customerEmail: input.customerEmail?.trim().toLowerCase() || undefined,
      category: input.category,
      serviceId: service.id,
      serviceNameSnapshot: service.name,
      addOnIds: addOns.map((a) => a.id),
      addOnNamesSnapshot: addOns.map((a) => a.name),
      priceAtBookingNgn: totalNgn,
      isFromPriceSnapshot: Boolean(service.isFromPrice),
      priceCategory: effectiveCategory,
      priceChargedNgn,
      assignedStaffId: staff?.id,
      assignedStaffName: staff?.name,
      scheduledStart: start.toISOString(),
      scheduledEnd: end.toISOString(),
      status: "booked",
      hairstyleName: input.hairstyleName?.trim() || undefined,
      hairstyleDescription: input.hairstyleDescription?.trim() || undefined,
      hairstylePhotoPath: input.hairstylePhotoPath || undefined,
      guardianName: input.guardianName?.trim() || undefined,
      guardianPhoneE164: input.guardianPhone
        ? normalizeNgPhone(input.guardianPhone)
        : undefined,
      consentAcceptedAt: new Date().toISOString(),
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    state.bookings.unshift(record);

    // Best-effort sync to Supabase when live URL & schema are provisioned
    try {
      const admin = getSupabaseAdmin();
      if (admin) {
        await admin.from("bookings").insert({
          id: record.id,
          booking_ref: record.bookingRef,
          customer_name: record.customerName,
          customer_phone_e164: record.customerPhoneE164,
          customer_email: record.customerEmail ?? null,
          category: record.category,
          service_id: record.serviceId,
          service_name_snapshot: record.serviceNameSnapshot,
          price_at_booking_ngn: record.priceAtBookingNgn,
          is_from_price_snapshot: record.isFromPriceSnapshot,
          price_category: record.priceCategory,
          price_charged_ngn: record.priceChargedNgn,
          scheduled_start: record.scheduledStart,
          scheduled_end: record.scheduledEnd,
          status: record.status,
          hairstyle_name: record.hairstyleName ?? null,
          hairstyle_description: record.hairstyleDescription ?? null,
          hairstyle_photo_path: record.hairstylePhotoPath ?? null,
          guardian_name: record.guardianName ?? null,
          guardian_phone_e164: record.guardianPhoneE164 ?? null,
          consent_accepted_at: record.consentAcceptedAt,
          notes: record.notes ?? null,
        });
      }
    } catch {
      // Schema may not be initialized yet; local/memory store remains consistent.
    }

    return record;
  });
}

export async function lookupSingleBookingReadOnly(
  bookingRef: string,
  phone: string
): Promise<Omit<BookingRecord, "hairstylePhotoPath"> | null> {
  const state = await readStore();
  const normalized = normalizeNgPhone(phone);
  const found = state.bookings.find(
    (b) =>
      b.bookingRef.toUpperCase() === bookingRef.trim().toUpperCase() &&
      b.customerPhoneE164 === normalized
  );
  if (!found) return null;
  const copy = { ...found };
  delete copy.hairstylePhotoPath;
  return copy;
}

export async function updateBookingStatus(input: {
  bookingId: string;
  status: BookingRecord["status"];
  actorId: string;
  actorName: string;
}): Promise<BookingRecord> {
  return mutateStore((state) => {
    const booking = state.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error("Booking not found.");
    const prev = booking.status;
    booking.status = input.status;
    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "booking.status_changed",
      "booking",
      booking.id,
      `${prev} -> ${input.status}`
    );
    return booking;
  });
}

// ---------------------------------------------------------------------------
// CLUB MEMBERSHIP (PAYSTACK PAYWALL + IN-SALON ENROLMENT)
// ---------------------------------------------------------------------------
export async function initiateClubMembershipCheckout(input: {
  fullName: string;
  phone: string;
  email: string;
  tierId: string;
  membershipType: "single" | "family";
  familyMembers: { fullName: string; phone?: string; isMinor?: boolean }[];
  personalClipper: boolean;
  deliveryMethod: "delivery" | "pickup";
  deliveryAddress?: string;
}): Promise<{
  payment: PaymentRecord;
  membership: MembershipAccountRecord;
  expectedAmountNgn: number;
}> {
  return mutateStore((state) => {
    const tier = state.clubTiers.find((t) => t.id === input.tierId);
    if (!tier) throw new Error("Selected club tier is invalid.");

    if (
      input.membershipType === "family" &&
      input.familyMembers.length > state.settings.maxFamilyMembers
    ) {
      throw new Error(
        `Family membership covers up to ${state.settings.maxFamilyMembers} covered members.`
      );
    }

    if (input.deliveryMethod === "delivery" && !input.deliveryAddress?.trim()) {
      throw new Error("Delivery address is required for printed club ID delivery.");
    }

    // Server-side authoritative pricing (client tampering ignored!)
    const baseNgn =
      input.membershipType === "family"
        ? tier.familyPriceNgn
        : tier.singlePriceNgn;
    const clipperNgn = input.personalClipper
      ? state.settings.personalClipperPriceNgn
      : 0;
    const deliveryNgn =
      input.deliveryMethod === "delivery"
        ? state.settings.cardDeliveryFeeNgn
        : 0;
    const expectedAmountNgn = baseNgn + clipperNgn + deliveryNgn;

    const phoneE164 = normalizeNgPhone(input.phone);
    const reference = generateOpaqueRef("PAY-CLUB");
    const membershipId = crypto.randomUUID();
    const membershipNumber = generateOpaqueRef("BE-CLB");

    const membership: MembershipAccountRecord = {
      id: membershipId,
      membershipNumber,
      fullName: input.fullName.trim(),
      phoneE164,
      email: input.email.trim().toLowerCase(),
      tierId: tier.id,
      tierName: tier.name,
      membershipType: input.membershipType,
      members: [
        {
          id: crypto.randomUUID(),
          fullName: input.fullName.trim(),
          phoneE164,
          relationship: "Main Member",
          isMinor: false,
        },
        ...(input.membershipType === "family"
          ? input.familyMembers
              .filter((m) => m.fullName.trim().length > 0)
              .map((m) => ({
                id: crypto.randomUUID(),
                fullName: m.fullName.trim(),
                phoneE164: m.phone ? normalizeNgPhone(m.phone) : undefined,
                relationship: "Family Member",
                isMinor: Boolean(m.isMinor),
              }))
          : []),
      ],
      personalClipperIncluded: input.personalClipper,
      clipperStorageStatus: input.personalClipper
        ? "Assigned — awaiting salon storage/collection setup"
        : undefined,
      deliveryMethod: input.deliveryMethod,
      deliveryAddress:
        input.deliveryMethod === "delivery"
          ? input.deliveryAddress?.trim()
          : "Pickup at Born Elite Salon",
      printFulfilmentStatus: "queued",
      status: "pending",
      enrolledVia: "paystack",
      createdAt: new Date().toISOString(),
    };

    const payment: PaymentRecord = {
      id: crypto.randomUUID(),
      reference,
      purpose: "club_membership",
      channel: "paystack",
      amountNgn: expectedAmountNgn,
      amountKobo: ngnToKobo(expectedAmountNgn),
      currency: "NGN",
      status: "pending",
      customerName: membership.fullName,
      customerEmail: membership.email,
      customerPhoneE164: membership.phoneE164,
      membershipAccountId: membership.id,
      metadata: {
        tierId: tier.id,
        membershipType: input.membershipType,
        personalClipper: input.personalClipper,
        deliveryMethod: input.deliveryMethod,
      },
      createdAt: new Date().toISOString(),
    };

    state.memberships.unshift(membership);
    state.payments.unshift(payment);

    return { payment, membership, expectedAmountNgn };
  });
}

function activatePaymentInState(
  state: StoreState,
  payment: PaymentRecord,
  transactionId?: string
): { membership?: MembershipAccountRecord; card?: CardRecord } {
  const now = new Date();

  if (payment.status === "success") {
    // Idempotent: already processed — return existing records without duplicating!
    const existingMembership = payment.membershipAccountId
      ? state.memberships.find((m) => m.id === payment.membershipAccountId)
      : undefined;
    const existingCard = payment.cardId
      ? state.cards.find((c) => c.id === payment.cardId)
      : undefined;
    return { membership: existingMembership, card: existingCard };
  }

  payment.status = "success";
  payment.verifiedAt = now.toISOString();
  if (transactionId) {
    payment.paystackTransactionId = transactionId;
  }

  if (payment.purpose === "club_membership" && payment.membershipAccountId) {
    const membership = state.memberships.find(
      (m) => m.id === payment.membershipAccountId
    );
    if (membership) {
      const tier = state.clubTiers.find((t) => t.id === membership.tierId);
      const months = tier?.durationMonths ?? 1;
      const expires = new Date(now);
      expires.setMonth(expires.getMonth() + months);

      membership.status = "active";
      membership.startsAt = now.toISOString();
      membership.expiresAt = expires.toISOString();

      const card: CardRecord = {
        id: crypto.randomUUID(),
        cardNumber: membership.membershipNumber,
        qrToken: `BEC-${crypto.randomBytes(8).toString("hex").toUpperCase()}`,
        cardType: "club_membership",
        status: "active",
        ownerName: membership.fullName,
        ownerPhoneE164: membership.phoneE164,
        ownerEmail: membership.email,
        tierName: membership.tierName,
        membershipType: membership.membershipType,
        membershipAccountId: membership.id,
        issuedAt: now.toISOString(),
        activatedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
      };
      state.cards.unshift(card);
      membership.cardId = card.id;
      payment.cardId = card.id;
      return { membership, card };
    }
  }

  if (payment.purpose === "gift_card" && payment.cardId) {
    const card = state.cards.find((c) => c.id === payment.cardId);
    if (card && card.status === "issued_pending") {
      const expires = new Date(now);
      expires.setDate(expires.getDate() + state.settings.giftCardValidityDays);
      card.status = "active";
      card.activatedAt = now.toISOString();
      card.expiresAt = expires.toISOString();
      return { card };
    }
  }

  return {};
}

export async function completeVerifiedPayment(input: {
  reference: string;
  paidAmountKobo: number;
  currency: string;
  transactionId?: string;
  webhookEventId?: string;
}): Promise<{
  ok: boolean;
  alreadyProcessed?: boolean;
  payment?: PaymentRecord;
  membership?: MembershipAccountRecord;
  card?: CardRecord;
  error?: string;
}> {
  return mutateStore((state) => {
    if (
      input.webhookEventId &&
      state.processedWebhookEvents.includes(input.webhookEventId)
    ) {
      return { ok: true, alreadyProcessed: true };
    }

    const payment = state.payments.find((p) => p.reference === input.reference);
    if (!payment) {
      return { ok: false, error: "Payment reference not found." };
    }

    if (input.currency !== "NGN" || input.paidAmountKobo !== payment.amountKobo) {
      return {
        ok: false,
        error: "Paid amount or currency mismatch against server order.",
      };
    }

    if (input.webhookEventId) {
      state.processedWebhookEvents.push(input.webhookEventId);
    }

    const alreadyProcessed = payment.status === "success";
    const { membership, card } = activatePaymentInState(
      state,
      payment,
      input.transactionId
    );

    return { ok: true, alreadyProcessed, payment, membership, card };
  });
}

export async function markPaymentFailedOrAbandoned(
  reference: string,
  status: "failed" | "abandoned" | "refunded" | "disputed"
): Promise<PaymentRecord | null> {
  return mutateStore((state) => {
    const payment = state.payments.find((p) => p.reference === reference);
    if (!payment) return null;
    payment.status = status;

    if ((status === "refunded" || status === "disputed") && payment.cardId) {
      const card = state.cards.find((c) => c.id === payment.cardId);
      if (card) {
        card.status = "voided_refunded";
        card.deactivationReason = `Payment ${status}`;
      }
      if (payment.membershipAccountId) {
        const mem = state.memberships.find(
          (m) => m.id === payment.membershipAccountId
        );
        if (mem) mem.status = "suspended";
      }
    }
    return payment;
  });
}

export async function enrolClubInSalon(input: {
  fullName: string;
  phone: string;
  email: string;
  tierId: string;
  membershipType: "single" | "family";
  familyMembers: { fullName: string; phone?: string; isMinor?: boolean }[];
  personalClipper: boolean;
  deliveryMethod: "delivery" | "pickup";
  deliveryAddress?: string;
  channel: "cash" | "pos" | "bank_transfer";
  proofRef: string;
  staffId: string;
  staffName: string;
}) {
  return mutateStore((state) => {
    const tier = state.clubTiers.find((t) => t.id === input.tierId);
    if (!tier) throw new Error("Invalid club tier.");

    const baseNgn =
      input.membershipType === "family"
        ? tier.familyPriceNgn
        : tier.singlePriceNgn;
    const clipperNgn = input.personalClipper
      ? state.settings.personalClipperPriceNgn
      : 0;
    const deliveryNgn =
      input.deliveryMethod === "delivery"
        ? state.settings.cardDeliveryFeeNgn
        : 0;
    const expectedAmountNgn = baseNgn + clipperNgn + deliveryNgn;

    const now = new Date();
    const expires = new Date(now);
    expires.setMonth(expires.getMonth() + tier.durationMonths);

    const phoneE164 = normalizeNgPhone(input.phone);
    const membershipId = crypto.randomUUID();
    const membershipNumber = generateOpaqueRef("BE-CLB");

    const membership: MembershipAccountRecord = {
      id: membershipId,
      membershipNumber,
      fullName: input.fullName.trim(),
      phoneE164,
      email: input.email.trim().toLowerCase(),
      tierId: tier.id,
      tierName: tier.name,
      membershipType: input.membershipType,
      members: [
        {
          id: crypto.randomUUID(),
          fullName: input.fullName.trim(),
          phoneE164,
          relationship: "Main Member",
          isMinor: false,
        },
        ...(input.membershipType === "family"
          ? input.familyMembers
              .filter((m) => m.fullName.trim().length > 0)
              .map((m) => ({
                id: crypto.randomUUID(),
                fullName: m.fullName.trim(),
                phoneE164: m.phone ? normalizeNgPhone(m.phone) : undefined,
                relationship: "Family Member",
                isMinor: Boolean(m.isMinor),
              }))
          : []),
      ],
      personalClipperIncluded: input.personalClipper,
      clipperStorageStatus: input.personalClipper
        ? "Assigned at till"
        : undefined,
      deliveryMethod: input.deliveryMethod,
      deliveryAddress:
        input.deliveryMethod === "delivery"
          ? input.deliveryAddress?.trim()
          : "Pickup at Born Elite Salon",
      printFulfilmentStatus: "queued",
      status: "active",
      enrolledVia: input.channel,
      inSalonProofRef: input.proofRef.trim(),
      enrolledByStaffName: input.staffName,
      startsAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      createdAt: now.toISOString(),
    };

    const card: CardRecord = {
      id: crypto.randomUUID(),
      cardNumber: membershipNumber,
      qrToken: `BEC-${crypto.randomBytes(8).toString("hex").toUpperCase()}`,
      cardType: "club_membership",
      status: "active",
      ownerName: membership.fullName,
      ownerPhoneE164: membership.phoneE164,
      ownerEmail: membership.email,
      tierName: tier.name,
      membershipType: input.membershipType,
      membershipAccountId: membership.id,
      issuedAt: now.toISOString(),
      activatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };
    membership.cardId = card.id;

    const payment: PaymentRecord = {
      id: crypto.randomUUID(),
      reference: generateOpaqueRef("SALON-CLUB"),
      purpose: "club_membership",
      channel: input.channel,
      amountNgn: expectedAmountNgn,
      amountKobo: ngnToKobo(expectedAmountNgn),
      currency: "NGN",
      status: "success",
      customerName: membership.fullName,
      customerEmail: membership.email,
      customerPhoneE164: membership.phoneE164,
      membershipAccountId: membership.id,
      cardId: card.id,
      verifiedAt: now.toISOString(),
      recordedByStaffName: input.staffName,
      metadata: {
        proofRef: input.proofRef.trim(),
        enrolledInSalon: true,
      },
      createdAt: now.toISOString(),
    };

    state.memberships.unshift(membership);
    state.cards.unshift(card);
    state.payments.unshift(payment);
    appendAudit(
      state,
      input.staffId,
      input.staffName,
      "club.in_salon_enrolment",
      "membership",
      membership.id,
      `Channel ${input.channel}, ref ${input.proofRef}`
    );

    return { membership, card, payment };
  });
}

// ---------------------------------------------------------------------------
// GIFT CARDS + LOST CARD REPLACEMENT
// ---------------------------------------------------------------------------
function generateSignedGiftCode(): { cardNumber: string; qrToken: string } {
  const seg1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const seg2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const seg3 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const base = `BEG-${seg1}-${seg2}-${seg3}`;
  const check = computeShortHmacTag(`GIFT:${base}`, 4);
  const qrEntropy = crypto.randomBytes(8).toString("hex").toUpperCase();
  const qrSig = computeShortHmacTag(`GIFTQR:${qrEntropy}`, 8);
  return {
    cardNumber: `${base}-${check}`,
    qrToken: `BEGQR-${qrEntropy}-${qrSig}`,
  };
}

function generateSignedVoucherCode(prefix = "BER"): string {
  const seg1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const seg2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const base = `${prefix}-${seg1}-${seg2}`;
  const check = computeShortHmacTag(`VOUCHER:${base}`, 4);
  return `${base}-${check}`;
}

export async function initiateGiftCardPurchase(input: {
  amountNgn: number;
  serviceId?: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  holderName: string;
  holderPhone?: string;
  channel: "paystack" | "cash" | "pos" | "bank_transfer";
  staffId?: string;
  staffName?: string;
}): Promise<{ card: CardRecord; payment: PaymentRecord }> {
  return mutateStore((state) => {
    let finalNgn = Math.round(input.amountNgn);
    let serviceName: string | undefined;

    if (input.serviceId) {
      const svc = state.catalogue.find((c) => c.id === input.serviceId);
      if (!svc) throw new Error("Gift service not found.");
      finalNgn = svc.priceNgn;
      serviceName = svc.name;
    }

    if (finalNgn < 1000) {
      throw new Error("Minimum gift card value is ₦1,000.");
    }

    const isInSalon = input.channel !== "paystack";
    const now = new Date();
    const expires = new Date(now);
    expires.setDate(expires.getDate() + state.settings.giftCardValidityDays);

    const signedGift = generateSignedGiftCode();
    const card: CardRecord = {
      id: crypto.randomUUID(),
      cardNumber: signedGift.cardNumber,
      qrToken: signedGift.qrToken,
      cardType: "gift",
      status: isInSalon ? "active" : "issued_pending",
      ownerName: input.holderName.trim() || input.buyerName.trim(),
      ownerPhoneE164: input.holderPhone
        ? normalizeNgPhone(input.holderPhone)
        : normalizeNgPhone(input.buyerPhone),
      ownerEmail: input.buyerEmail.trim().toLowerCase(),
      valueNgn: finalNgn,
      serviceName,
      buyerName: input.buyerName.trim(),
      holderName: input.holderName.trim() || input.buyerName.trim(),
      issuedAt: now.toISOString(),
      activatedAt: isInSalon ? now.toISOString() : undefined,
      expiresAt: isInSalon ? expires.toISOString() : undefined,
    };

    const payment: PaymentRecord = {
      id: crypto.randomUUID(),
      reference: generateOpaqueRef(isInSalon ? "SALON-GFT" : "PAY-GFT"),
      purpose: "gift_card",
      channel: input.channel,
      amountNgn: finalNgn,
      amountKobo: ngnToKobo(finalNgn),
      currency: "NGN",
      status: isInSalon ? "success" : "pending",
      customerName: input.buyerName.trim(),
      customerEmail: input.buyerEmail.trim().toLowerCase(),
      customerPhoneE164: normalizeNgPhone(input.buyerPhone),
      cardId: card.id,
      verifiedAt: isInSalon ? now.toISOString() : undefined,
      recordedByStaffName: input.staffName,
      metadata: {
        holderName: card.holderName,
        serviceName: serviceName ?? null,
      },
      createdAt: now.toISOString(),
    };

    state.cards.unshift(card);
    state.payments.unshift(payment);

    if (isInSalon && input.staffId && input.staffName) {
      appendAudit(
        state,
        input.staffId,
        input.staffName,
        "gift_card.issued_in_salon",
        "card",
        card.id,
        `Channel ${input.channel}`
      );
    }

    return { card, payment };
  });
}

export async function redeemGiftCardAtomic(input: {
  qrOrCode: string;
  staffId: string;
  staffName: string;
}): Promise<{ ok: boolean; card?: CardRecord; error?: string }> {
  return mutateStore((state) => {
    const query = input.qrOrCode.trim().toUpperCase();
    const card = state.cards.find(
      (c) =>
        c.cardType === "gift" &&
        (c.qrToken.toUpperCase() === query || c.cardNumber.toUpperCase() === query)
    );

    if (!card) {
      return { ok: false, error: "Invalid or forged gift card code." };
    }
    if (query.startsWith("BEGQR-")) {
      const parts = query.split("-");
      if (parts.length !== 3 || computeShortHmacTag(`GIFTQR:${parts[1]}`, 8) !== parts[2]) {
        return { ok: false, error: "Gift card QR signature check failed." };
      }
    } else if (query.startsWith("BEG-") && query.split("-").length === 5) {
      const parts = query.split("-");
      const base = parts.slice(0, 4).join("-");
      if (computeShortHmacTag(`GIFT:${base}`, 4) !== parts[4]) {
        return { ok: false, error: "Gift card code check digit is invalid." };
      }
    }
    if (card.status === "replaced") {
      return {
        ok: false,
        error: "DEACTIVATED / REPLACED CARD — DO NOT HONOUR.",
        card,
      };
    }
    if (card.status === "redeemed") {
      return {
        ok: false,
        error: `Already redeemed on ${card.redeemedAt ?? "earlier visit"}.`,
        card,
      };
    }
    if (card.expiresAt && new Date(card.expiresAt).getTime() < Date.now()) {
      card.status = "expired";
      return { ok: false, error: "Gift card has expired.", card };
    }
    if (card.status !== "active") {
      return {
        ok: false,
        error: `Gift card is not active (status: ${card.status}).`,
        card,
      };
    }

    card.status = "redeemed";
    card.redeemedAt = new Date().toISOString();
    card.redeemedByStaffName = input.staffName;

    appendAudit(
      state,
      input.staffId,
      input.staffName,
      "gift_card.redeemed",
      "card",
      card.id,
      `Redeemed ${card.cardNumber}`
    );

    return { ok: true, card };
  });
}

export async function replaceLostCard(input: {
  cardId: string;
  reason: string;
  actorId: string;
  actorName: string;
}): Promise<{ oldCard: CardRecord; newCard: CardRecord }> {
  return mutateStore((state) => {
    const oldCard = state.cards.find((c) => c.id === input.cardId);
    if (!oldCard) throw new Error("Card not found.");
    if (oldCard.status === "replaced" || oldCard.status === "redeemed") {
      throw new Error(`Cannot replace card in status '${oldCard.status}'.`);
    }

    const prefix =
      oldCard.cardType === "club_membership"
        ? "BEC"
        : oldCard.cardType === "gift"
        ? "BEG"
        : "BEL";

    const newCard: CardRecord = {
      ...oldCard,
      id: crypto.randomUUID(),
      cardNumber: generateOpaqueRef(`${oldCard.cardNumber.slice(0, 6)}R`),
      qrToken: `${prefix}-${crypto.randomBytes(8).toString("hex").toUpperCase()}`,
      issuedAt: new Date().toISOString(),
      replacedByCardId: undefined,
      deactivationReason: undefined,
    };

    oldCard.status = "replaced";
    oldCard.replacedByCardId = newCard.id;
    oldCard.deactivationReason = input.reason.trim() || "Lost card replaced";

    state.cards.unshift(newCard);

    if (oldCard.membershipAccountId) {
      const mem = state.memberships.find(
        (m) => m.id === oldCard.membershipAccountId
      );
      if (mem) {
        mem.cardId = newCard.id;
        mem.printFulfilmentStatus = "queued";
      }
    }

    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "card.lost_replaced",
      "card",
      oldCard.id,
      input.reason,
      { newCardId: newCard.id, newCardNumber: newCard.cardNumber }
    );

    return { oldCard, newCard };
  });
}

// ---------------------------------------------------------------------------
// LOYALTY (WALK-IN ONLY) + DYNAMIC SINGLE-USE QR TOKENS + REFERRALS
// ---------------------------------------------------------------------------
export async function issueDynamicTillToken(input: {
  serviceName: string;
  staffId: string;
  staffName: string;
}): Promise<DynamicTillToken> {
  return mutateStore((state) => {
    const token: DynamicTillToken = {
      token: `BELT-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
      issuedByStaffId: input.staffId,
      issuedByStaffName: input.staffName,
      serviceName: input.serviceName,
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(), // 5-minute TTL
    };
    state.tillTokens.unshift(token);
    return token;
  });
}

function extractQrToken(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes("qr=")) {
    try {
      const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://x.local/${trimmed}`);
      const q = parsed.searchParams.get("qr");
      if (q) return q.trim().toUpperCase();
    } catch {
      const m = trimmed.match(/qr=([^&\s]+)/i);
      if (m?.[1]) return decodeURIComponent(m[1]).trim().toUpperCase();
    }
  }
  return trimmed.toUpperCase();
}

export async function getActiveInHouseLoyaltyQrToken(): Promise<string> {
  const state = await readStore();
  return getInHouseSalonQrToken(state.settings.inHouseLoyaltyQrNonce ?? "BE2026");
}

export async function rotateInHouseLoyaltyQrNonce(input: {
  actorId: string;
  actorName: string;
}): Promise<{ nonce: string; qrToken: string }> {
  return mutateStore((state) => {
    const nonce = crypto.randomBytes(3).toString("hex").toUpperCase();
    state.settings.inHouseLoyaltyQrNonce = nonce;
    const qrToken = getInHouseSalonQrToken(nonce);
    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "loyalty.inhouse_qr_rotated",
      "site_settings",
      "inhouse_qr",
      `New in-house QR issued`
    );
    return { nonce, qrToken };
  });
}

function validateScannedLoyaltyQrInState(
  state: StoreState,
  rawQr: string
):
  | { valid: true; kind: "inhouse"; token: string; serviceName: string; staffName: string }
  | { valid: true; kind: "till_token"; token: string; serviceName: string; staffName: string; tillRef: DynamicTillToken }
  | { valid: false; error: string } {
  const candidate = extractQrToken(rawQr);
  if (!candidate) {
    return { valid: false, error: "Scan the Born Elite in-house QR code." };
  }

  const activeNonce = state.settings.inHouseLoyaltyQrNonce ?? "BE2026";
  if (candidate.startsWith("BELQ-") && verifyInHouseSalonQrToken(candidate, activeNonce)) {
    return {
      valid: true,
      kind: "inhouse",
      token: candidate,
      serviceName: "Paid Salon Visit",
      staffName: "In-House QR Check-In",
    };
  }

  if (candidate.startsWith("BELT-")) {
    const till = state.tillTokens.find((t) => t.token.toUpperCase() === candidate);
    if (!till) {
      return { valid: false, error: "Unrecognized till token." };
    }
    if (till.consumedAt) {
      return { valid: false, error: "This single-use till token was already used." };
    }
    if (new Date(till.expiresAt).getTime() < Date.now()) {
      return { valid: false, error: "This till token expired. Scan the salon QR or ask reception." };
    }
    return {
      valid: true,
      kind: "till_token",
      token: candidate,
      serviceName: till.serviceName,
      staffName: till.issuedByStaffName,
      tillRef: till,
    };
  }

  return {
    valid: false,
    error: "Only the official Born Elite in-house QR code is accepted here.",
  };
}

export async function verifyInHouseLoyaltyQr(rawQr: string): Promise<{
  valid: boolean;
  kind?: "inhouse" | "till_token";
  token?: string;
  error?: string;
}> {
  const state = await readStore();
  if (!state.settings.electronicLoyaltyEnabled) {
    return { valid: false, error: "QR loyalty check-in is currently paused by management." };
  }
  const check = validateScannedLoyaltyQrInState(state, rawQr);
  if (!check.valid) return { valid: false, error: check.error };
  return { valid: true, kind: check.kind, token: check.token };
}

export async function checkLoyaltyVisitorStatus(phone: string): Promise<{
  isClubMember: boolean;
  isNewcomer: boolean;
  account: LoyaltyAccountRecord | null;
}> {
  const state = await readStore();
  const phoneE164 = normalizeNgPhone(phone);
  const isClubMember = state.memberships.some(
    (m) =>
      m.status === "active" &&
      (m.phoneE164 === phoneE164 ||
        m.members.some((mem) => mem.phoneE164 === phoneE164))
  );
  const account = state.loyaltyAccounts.find((a) => a.phoneE164 === phoneE164) ?? null;
  return {
    isClubMember,
    isNewcomer: !account,
    account,
  };
}

function applyStampToAccount(
  account: LoyaltyAccountRecord,
  serviceName: string,
  staffName: string
): {
  rewardUnlocked?: "half_price" | "free_service";
  voucher?: LoyaltyVoucher;
} {
  let rewardUnlocked: "half_price" | "free_service" | undefined;
  let voucher: LoyaltyVoucher | undefined;
  if (!account.vouchers) account.vouchers = [];
  account.totalVerifiedVisits = (account.totalVerifiedVisits ?? 0) + 1;

  if (account.halfPriceRewardReady) {
    // 5th visit of Round 1 = half-price reward redeemed (does NOT earn stamp)
    account.halfPriceRewardReady = false;
    account.round = 2;
    account.paidStampsInRound = 0;
    const activeHalf = account.vouchers.find(
      (v) => v.type === "half_price" && v.status === "active"
    );
    if (activeHalf) {
      activeHalf.status = "redeemed";
      activeHalf.redeemedAt = new Date().toISOString();
    }
    account.events.unshift({
      id: crypto.randomUUID(),
      delta: -1,
      eventType: "reward_redeemed_half",
      serviceName,
      verifiedByStaffName: staffName,
      createdAt: new Date().toISOString(),
    });
    return {};
  }

  if (account.freeServiceRewardReady) {
    // 5th visit of Round 2 = free qualifying service redeemed
    account.freeServiceRewardReady = false;
    account.round = 1;
    account.paidStampsInRound = 0;
    account.completedCycles += 1;
    const activeFree = account.vouchers.find(
      (v) => v.type === "free_service" && v.status === "active"
    );
    if (activeFree) {
      activeFree.status = "redeemed";
      activeFree.redeemedAt = new Date().toISOString();
    }
    account.events.unshift({
      id: crypto.randomUUID(),
      delta: -1,
      eventType: "reward_redeemed_free",
      serviceName,
      verifiedByStaffName: staffName,
      createdAt: new Date().toISOString(),
    });
    return {};
  }

  account.paidStampsInRound += 1;
  account.isFirstTimerPendingWelcome = false;
  account.events.unshift({
    id: crypto.randomUUID(),
    delta: 1,
    eventType: "visit_stamp",
    serviceName,
    verifiedByStaffName: staffName,
    createdAt: new Date().toISOString(),
  });

  if (account.paidStampsInRound >= 4) {
    const now = new Date();
    const exp = new Date(now);
    exp.setDate(exp.getDate() + 90);

    if (account.round === 1) {
      account.halfPriceRewardReady = true;
      rewardUnlocked = "half_price";
      voucher = {
        id: crypto.randomUUID(),
        code: generateSignedVoucherCode("BEVH"),
        type: "half_price",
        label: "50% Off 5th Visit (Round 1 Reward)",
        status: "active",
        issuedAt: now.toISOString(),
        expiresAt: exp.toISOString(),
      };
      account.vouchers.unshift(voucher);
    } else {
      account.freeServiceRewardReady = true;
      rewardUnlocked = "free_service";
      voucher = {
        id: crypto.randomUUID(),
        code: generateSignedVoucherCode("BEVF"),
        type: "free_service",
        label: "Free Qualifying Service (Round 2 Reward)",
        status: "active",
        issuedAt: now.toISOString(),
        expiresAt: exp.toISOString(),
      };
      account.vouchers.unshift(voucher);
    }
  }

  return { rewardUnlocked, voucher };
}

export async function checkInWithInHouseQr(input: {
  qrCode: string;
  phone: string;
  customerName?: string;
  email?: string;
  serviceName?: string;
}): Promise<{
  account: LoyaltyAccountRecord;
  isFirstVisit: boolean;
  rewardUnlocked?: "half_price" | "free_service";
  voucher?: LoyaltyVoucher;
}> {
  return mutateStore((state) => {
    if (!state.settings.electronicLoyaltyEnabled) {
      throw new Error("QR loyalty check-in is currently paused by management.");
    }
    const check = validateScannedLoyaltyQrInState(state, input.qrCode);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const phoneE164 = normalizeNgPhone(input.phone);
    const isClubMember = state.memberships.some(
      (m) =>
        m.status === "active" &&
        (m.phoneE164 === phoneE164 ||
          m.members.some((mem) => mem.phoneE164 === phoneE164))
    );
    if (isClubMember) {
      throw new Error(
        "Active Club Members already receive member pricing and do not collect walk-in loyalty stamps."
      );
    }

    let account = state.loyaltyAccounts.find((a) => a.phoneE164 === phoneE164);
    const isFirstVisit = !account;

    if (!account) {
      const cleanName = (input.customerName ?? "").trim();
      if (cleanName.length < 2) {
        throw new Error("NEWCOMER_FORM_REQUIRED");
      }
      const cardNumber = generateOpaqueRef("BE-LOY");
      const qrToken = `BEL-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
      account = {
        id: crypto.randomUUID(),
        customerName: cleanName,
        phoneE164,
        email: input.email?.trim().toLowerCase() || undefined,
        cardNumber,
        qrToken,
        round: 1,
        paidStampsInRound: 0,
        totalVerifiedVisits: 0,
        halfPriceRewardReady: false,
        freeServiceRewardReady: false,
        completedCycles: 0,
        isFirstTimerPendingWelcome: true,
        vouchers: [],
        events: [],
        createdAt: new Date().toISOString(),
      };
      state.loyaltyAccounts.unshift(account);
      state.cards.unshift({
        id: crypto.randomUUID(),
        cardNumber,
        qrToken,
        cardType: "loyalty",
        status: "active",
        ownerName: account.customerName,
        ownerPhoneE164: phoneE164,
        ownerEmail: account.email,
        issuedAt: new Date().toISOString(),
        activatedAt: new Date().toISOString(),
      });
    } else {
      // Guard accidental double-tap within 15 seconds for static desk QR
      const latestEvent = account.events[0];
      if (
        check.kind === "inhouse" &&
        latestEvent &&
        Date.now() - new Date(latestEvent.createdAt).getTime() < 15_000
      ) {
        throw new Error("Visit just recorded. Wait a moment before scanning again.");
      }
      if (input.email?.trim() && !account.email) {
        account.email = input.email.trim().toLowerCase();
      }
    }

    const svcName = input.serviceName?.trim() || check.serviceName;
    const { rewardUnlocked, voucher } = applyStampToAccount(
      account,
      svcName,
      check.staffName
    );

    if (check.kind === "till_token") {
      check.tillRef.consumedAt = new Date().toISOString();
      check.tillRef.consumedByPhone = phoneE164;
    }

    appendAudit(
      state,
      "customer-qr",
      account.customerName,
      "loyalty.inhouse_qr_checkin",
      "loyalty_account",
      account.id,
      `${check.kind}: ${svcName}`
    );

    return { account, isFirstVisit, rewardUnlocked, voucher };
  });
}

export async function redeemLoyaltyVoucherAtomic(input: {
  code: string;
  staffId: string;
  staffName: string;
}): Promise<{ ok: boolean; voucher?: LoyaltyVoucher; account?: LoyaltyAccountRecord; error?: string }> {
  return mutateStore((state) => {
    const q = input.code.trim().toUpperCase();
    const parts = q.split("-");
    if (parts.length !== 4) {
      return { ok: false, error: "Invalid voucher format." };
    }
    const base = parts.slice(0, 3).join("-");
    if (computeShortHmacTag(`VOUCHER:${base}`, 4) !== parts[3]) {
      return { ok: false, error: "Voucher signature invalid." };
    }

    for (const acc of state.loyaltyAccounts) {
      const voucher = acc.vouchers?.find((v) => v.code.toUpperCase() === q);
      if (voucher) {
        if (voucher.status === "redeemed") {
          return { ok: false, voucher, account: acc, error: "Voucher already redeemed." };
        }
        if (new Date(voucher.expiresAt).getTime() < Date.now()) {
          return { ok: false, voucher, account: acc, error: "Voucher has expired." };
        }
        voucher.status = "redeemed";
        voucher.redeemedAt = new Date().toISOString();
        if (voucher.type === "half_price" && acc.halfPriceRewardReady) {
          acc.halfPriceRewardReady = false;
          acc.round = 2;
          acc.paidStampsInRound = 0;
        } else if (voucher.type === "free_service" && acc.freeServiceRewardReady) {
          acc.freeServiceRewardReady = false;
          acc.round = 1;
          acc.paidStampsInRound = 0;
          acc.completedCycles += 1;
        }
        acc.events.unshift({
          id: crypto.randomUUID(),
          delta: -1,
          eventType: voucher.type === "half_price" ? "reward_redeemed_half" : "reward_redeemed_free",
          serviceName: voucher.label,
          verifiedByStaffName: input.staffName,
          createdAt: new Date().toISOString(),
        });
        appendAudit(
          state,
          input.staffId,
          input.staffName,
          "loyalty.voucher_redeemed",
          "loyalty_account",
          acc.id,
          voucher.code
        );
        return { ok: true, voucher, account: acc };
      }
    }
    return { ok: false, error: "Voucher not found." };
  });
}

export async function claimDynamicTillStamp(input: {
  token: string;
  customerName: string;
  phone: string;
}): Promise<{
  account: LoyaltyAccountRecord;
  isFirstVisit: boolean;
  rewardUnlocked?: "half_price" | "free_service";
}> {
  return mutateStore((state) => {
    const phoneE164 = normalizeNgPhone(input.phone);

    // Club members do not collect walk-in loyalty stamps (Sec 5)
    const isClubMember = state.memberships.some(
      (m) =>
        m.status === "active" &&
        (m.phoneE164 === phoneE164 ||
          m.members.some((mem) => mem.phoneE164 === phoneE164))
    );
    if (isClubMember) {
      throw new Error(
        "Active Club Members already receive member pricing and do not collect walk-in loyalty stamps."
      );
    }

    const till = state.tillTokens.find(
      (t) => t.token.toUpperCase() === input.token.trim().toUpperCase()
    );
    if (!till) {
      throw new Error("Invalid till QR token. Ask staff at the desk for today's till code.");
    }
    if (till.consumedAt) {
      throw new Error("This single-use till QR token has already been used.");
    }
    if (new Date(till.expiresAt).getTime() < Date.now()) {
      throw new Error("This till QR token has expired. Ask staff to issue a fresh code.");
    }

    let account = state.loyaltyAccounts.find((a) => a.phoneE164 === phoneE164);
    const isFirstVisit = !account;

    if (!account) {
      const cardNumber = generateOpaqueRef("BE-LOY");
      const qrToken = `BEL-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
      account = {
        id: crypto.randomUUID(),
        customerName: input.customerName.trim(),
        phoneE164,
        cardNumber,
        qrToken,
        round: 1,
        paidStampsInRound: 0,
        halfPriceRewardReady: false,
        freeServiceRewardReady: false,
        completedCycles: 0,
        isFirstTimerPendingWelcome: true,
        events: [],
        createdAt: new Date().toISOString(),
      };
      state.loyaltyAccounts.unshift(account);
      state.cards.unshift({
        id: crypto.randomUUID(),
        cardNumber,
        qrToken,
        cardType: "loyalty",
        status: "active",
        ownerName: account.customerName,
        ownerPhoneE164: phoneE164,
        issuedAt: new Date().toISOString(),
        activatedAt: new Date().toISOString(),
      });
    }

    const { rewardUnlocked } = applyStampToAccount(
      account,
      till.serviceName,
      till.issuedByStaffName
    );
    till.consumedAt = new Date().toISOString();
    till.consumedByPhone = phoneE164;

    return { account, isFirstVisit, rewardUnlocked };
  });
}

export async function awardOrReverseLoyaltyStampByStaff(input: {
  phone: string;
  customerName: string;
  serviceName: string;
  action: "stamp" | "reverse";
  reason?: string;
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
}): Promise<LoyaltyAccountRecord> {
  return mutateStore((state) => {
    const phoneE164 = normalizeNgPhone(input.phone);

    if (input.action === "reverse" && input.staffRole !== "owner_admin") {
      throw new Error("Only Owner/Admin can reverse a loyalty stamp.");
    }

    const isClubMember = state.memberships.some(
      (m) =>
        m.status === "active" &&
        (m.phoneE164 === phoneE164 ||
          m.members.some((mem) => mem.phoneE164 === phoneE164))
    );
    if (isClubMember && input.action === "stamp") {
      throw new Error("Active Club Members do not collect walk-in loyalty stamps.");
    }

    let account = state.loyaltyAccounts.find((a) => a.phoneE164 === phoneE164);
    if (!account) {
      if (input.action === "reverse") {
        throw new Error("Loyalty record not found.");
      }
      const cardNumber = generateOpaqueRef("BE-LOY");
      const qrToken = `BEL-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
      account = {
        id: crypto.randomUUID(),
        customerName: input.customerName.trim(),
        phoneE164,
        cardNumber,
        qrToken,
        round: 1,
        paidStampsInRound: 0,
        halfPriceRewardReady: false,
        freeServiceRewardReady: false,
        completedCycles: 0,
        isFirstTimerPendingWelcome: false,
        events: [],
        createdAt: new Date().toISOString(),
      };
      state.loyaltyAccounts.unshift(account);
      state.cards.unshift({
        id: crypto.randomUUID(),
        cardNumber,
        qrToken,
        cardType: "loyalty",
        status: "active",
        ownerName: account.customerName,
        ownerPhoneE164: phoneE164,
        issuedAt: new Date().toISOString(),
        activatedAt: new Date().toISOString(),
      });
    }

    if (input.action === "reverse") {
      if (!input.reason?.trim()) {
        throw new Error("A reason is mandatory for manual stamp reversal.");
      }
      if (account.paidStampsInRound > 0) {
        account.paidStampsInRound -= 1;
      }
      account.halfPriceRewardReady = false;
      account.freeServiceRewardReady = false;
      account.events.unshift({
        id: crypto.randomUUID(),
        delta: -1,
        eventType: "manual_reversal",
        serviceName: input.serviceName,
        reason: input.reason.trim(),
        verifiedByStaffName: input.staffName,
        createdAt: new Date().toISOString(),
      });
      appendAudit(
        state,
        input.staffId,
        input.staffName,
        "loyalty.stamp_reversed",
        "loyalty_account",
        account.id,
        input.reason
      );
      return account;
    }

    applyStampToAccount(account, input.serviceName, input.staffName);
    appendAudit(
      state,
      input.staffId,
      input.staffName,
      "loyalty.stamp_awarded",
      "loyalty_account",
      account.id,
      input.serviceName
    );
    return account;
  });
}

export async function submitReferral(input: {
  referrerName: string;
  referrerPhone: string;
  referredName: string;
  referredPhone: string;
  firstVisitDate: string;
  evidenceNote?: string;
  thirdPartyConsentConfirmed: boolean;
}): Promise<ReferralRecord> {
  return mutateStore((state) => {
    if (!input.thirdPartyConsentConfirmed) {
      throw new Error(
        "Please confirm you have permission to share your friend's contact details for referral verification."
      );
    }
    const referrerPhoneE164 = normalizeNgPhone(input.referrerPhone);
    const referredPhoneE164 = normalizeNgPhone(input.referredPhone);

    if (referrerPhoneE164 === referredPhoneE164) {
      throw new Error("You cannot refer yourself.");
    }

    const alreadyClaimed = state.referrals.find(
      (r) => r.referredPhoneE164 === referredPhoneE164
    );
    if (alreadyClaimed) {
      throw new Error(
        "This referred phone number has already been logged and cannot be claimed twice."
      );
    }

    const record: ReferralRecord = {
      id: crypto.randomUUID(),
      referrerName: input.referrerName.trim(),
      referrerPhoneE164,
      referredName: input.referredName.trim(),
      referredPhoneE164,
      firstVisitDate: input.firstVisitDate,
      evidenceNote: input.evidenceNote?.trim() || undefined,
      thirdPartyConsentConfirmed: true,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    state.referrals.unshift(record);
    return record;
  });
}

export async function reviewReferral(input: {
  referralId: string;
  decision: "verified" | "rejected";
  reason: string;
  staffId: string;
  staffName: string;
}): Promise<ReferralRecord> {
  return mutateStore((state) => {
    const ref = state.referrals.find((r) => r.id === input.referralId);
    if (!ref) throw new Error("Referral record not found.");
    if (!input.reason.trim()) {
      throw new Error("Staff approval/rejection reason is required.");
    }
    ref.status = input.decision;
    ref.reviewedByStaffName = input.staffName;
    ref.reviewedAt = new Date().toISOString();
    ref.reviewReason = input.reason.trim();

    if (input.decision === "verified") {
      const verifiedCount = state.referrals.filter(
        (r) =>
          r.referrerPhoneE164 === ref.referrerPhoneE164 &&
          r.status === "verified"
      ).length;
      if (verifiedCount > 0 && verifiedCount % 5 === 0) {
        let acc = state.loyaltyAccounts.find(
          (a) => a.phoneE164 === ref.referrerPhoneE164
        );
        if (!acc) {
          const cardNumber = generateOpaqueRef("BE-LOY");
          const qrToken = `BEL-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
          acc = {
            id: crypto.randomUUID(),
            customerName: ref.referrerName,
            phoneE164: ref.referrerPhoneE164,
            cardNumber,
            qrToken,
            round: 1,
            paidStampsInRound: 0,
            totalVerifiedVisits: 0,
            halfPriceRewardReady: false,
            freeServiceRewardReady: false,
            completedCycles: 0,
            isFirstTimerPendingWelcome: false,
            vouchers: [],
            events: [],
            createdAt: new Date().toISOString(),
          };
          state.loyaltyAccounts.unshift(acc);
        }
        if (!acc.vouchers) acc.vouchers = [];
        const now = new Date();
        const exp = new Date(now);
        exp.setDate(exp.getDate() + 90);
        acc.vouchers.unshift({
          id: crypto.randomUUID(),
          code: generateSignedVoucherCode("BERF"),
          type: "referral_free",
          label: "Free Service (5 Verified Referrals Reward)",
          status: "active",
          issuedAt: now.toISOString(),
          expiresAt: exp.toISOString(),
        });
      }
    }

    appendAudit(
      state,
      input.staffId,
      input.staffName,
      `referral.${input.decision}`,
      "referral",
      ref.id,
      input.reason
    );
    return ref;
  });
}

// ---------------------------------------------------------------------------
// COMPLAINTS & FEEDBACK (WITH NAMED-STAFF FIREWALL)
// ---------------------------------------------------------------------------
export async function submitFeedback(input: {
  type: "complaint" | "positive_remark";
  customerName: string;
  customerContact: string;
  isAnonymous?: boolean;
  serviceName?: string;
  visitDate?: string;
  rating: number;
  category: string;
  message: string;
  namedStaffId?: string;
  testimonialConsent?: boolean;
}): Promise<FeedbackRecord> {
  return mutateStore((state) => {
    const namedStaff = input.namedStaffId
      ? state.staff.find((s) => s.id === input.namedStaffId)
      : undefined;

    const record: FeedbackRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateOpaqueRef(
        input.type === "complaint" ? "BE-CMP" : "BE-FBK"
      ),
      type: input.type,
      status: "new",
      customerName: input.isAnonymous
        ? "Anonymous Client"
        : input.customerName.trim(),
      customerContact: input.customerContact.trim(),
      isAnonymous: Boolean(input.isAnonymous),
      serviceName: input.serviceName?.trim() || undefined,
      visitDate: input.visitDate || undefined,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      category: input.category.trim(),
      message: input.message.trim(),
      namedStaffId: namedStaff?.id,
      namedStaffName: namedStaff?.name,
      testimonialConsent:
        input.type === "positive_remark" && Boolean(input.testimonialConsent),
      testimonialConsentAt:
        input.type === "positive_remark" && input.testimonialConsent
          ? new Date().toISOString()
          : undefined,
      testimonialPublished: false,
      notes: [],
      createdAt: new Date().toISOString(),
    };
    state.feedback.unshift(record);
    return record;
  });
}

export async function updateFeedbackByStaff(input: {
  feedbackId: string;
  actorId: string;
  actorName: string;
  actorRole: StaffRole;
  status?: FeedbackRecord["status"];
  assignedStaffId?: string;
  noteBody?: string;
  isInternalNote?: boolean;
  testimonialPublished?: boolean;
}): Promise<FeedbackRecord> {
  return mutateStore((state) => {
    const item = state.feedback.find((f) => f.id === input.feedbackId);
    if (!item) throw new Error("Feedback record not found.");

    // NAMED-STAFF FIREWALL (PRD Sec 10 & Sec 17)
    if (item.namedStaffId && item.namedStaffId === input.actorId) {
      throw new Error(
        "Access denied: staff named in a complaint cannot view, edit, assign, or close it."
      );
    }

    if (
      input.actorRole !== "owner_admin" &&
      input.actorRole !== "front_desk"
    ) {
      throw new Error("Only Owner/Admin or Front Desk can manage feedback.");
    }

    if (input.status === "closed" && input.actorRole !== "owner_admin") {
      throw new Error("Only Owner/Admin can close or archive complaints.");
    }

    if (input.status) {
      item.status = input.status;
      if (input.status === "responded" && !item.firstRespondedAt) {
        item.firstRespondedAt = new Date().toISOString();
      }
      if (input.status === "resolved" && !item.resolvedAt) {
        item.resolvedAt = new Date().toISOString();
      }
      if (input.status === "closed") {
        item.closedAt = new Date().toISOString();
      }
    }

    if (input.assignedStaffId) {
      const target = state.staff.find((s) => s.id === input.assignedStaffId);
      if (target) {
        if (target.id === item.namedStaffId) {
          throw new Error("Cannot assign a complaint to the named staff member.");
        }
        item.assignedStaffId = target.id;
        item.assignedStaffName = target.name;
      }
    }

    if (typeof input.testimonialPublished === "boolean") {
      if (input.actorRole !== "owner_admin") {
        throw new Error("Only Owner/Admin can publish testimonials.");
      }
      if (input.testimonialPublished && !item.testimonialConsent) {
        throw new Error(
          "Cannot publish testimonial without explicit customer consent."
        );
      }
      item.testimonialPublished = input.testimonialPublished;
      if (!input.testimonialPublished) {
        item.testimonialRevokedAt = new Date().toISOString();
      } else {
        item.testimonialRevokedAt = undefined;
      }
    }

    if (input.noteBody?.trim()) {
      item.notes.push({
        id: crypto.randomUUID(),
        authorStaffId: input.actorId,
        authorStaffName: input.actorName,
        isInternal: input.isInternalNote ?? true,
        body: input.noteBody.trim(),
        createdAt: new Date().toISOString(),
      });
      if (!input.isInternalNote && !item.firstRespondedAt) {
        item.firstRespondedAt = new Date().toISOString();
      }
    }

    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "feedback.updated",
      "feedback",
      item.id,
      input.status ? `Status: ${input.status}` : "Note/Settings updated"
    );

    return item;
  });
}

// ---------------------------------------------------------------------------
// ADMIN DASHBOARD + TILL QR LOOKUP + CMS EDITS + CUSTOMER ACCOUNT PORTAL
// ---------------------------------------------------------------------------
export async function lookupCustomerByQrOrQuery(query: string) {
  const state = await readStore();
  const q = query.trim();
  const qUpper = q.toUpperCase();
  const normalizedPhone = normalizeNgPhone(q);

  const card = state.cards.find(
    (c) =>
      c.qrToken.toUpperCase() === qUpper ||
      c.cardNumber.toUpperCase() === qUpper
  );

  const matchedPhone = card?.ownerPhoneE164 ?? normalizedPhone;

  const memberships = state.memberships.filter(
    (m) =>
      (card?.membershipAccountId && m.id === card.membershipAccountId) ||
      m.membershipNumber.toUpperCase() === qUpper ||
      m.phoneE164 === matchedPhone ||
      m.fullName.toLowerCase().includes(q.toLowerCase()) ||
      m.members.some(
        (mem) =>
          mem.phoneE164 === matchedPhone ||
          mem.fullName.toLowerCase().includes(q.toLowerCase())
      )
  );

  const loyalty = state.loyaltyAccounts.filter(
    (l) =>
      l.phoneE164 === matchedPhone ||
      l.cardNumber.toUpperCase() === qUpper ||
      l.qrToken.toUpperCase() === qUpper ||
      l.customerName.toLowerCase().includes(q.toLowerCase())
  );

  const giftCards = state.cards.filter(
    (c) =>
      c.cardType === "gift" &&
      (c.id === card?.id ||
        c.cardNumber.toUpperCase() === qUpper ||
        c.qrToken.toUpperCase() === qUpper ||
        c.ownerPhoneE164 === matchedPhone ||
        c.ownerName.toLowerCase().includes(q.toLowerCase()))
  );

  const bookings = state.bookings.filter(
    (b) =>
      b.bookingRef.toUpperCase() === qUpper ||
      b.customerPhoneE164 === matchedPhone ||
      b.customerName.toLowerCase().includes(q.toLowerCase())
  );

  return {
    scannedCard: card ?? null,
    deactivatedAlert: card?.status === "replaced" || card?.status === "voided_refunded",
    memberships,
    loyalty,
    giftCards,
    bookings,
  };
}

export async function getCustomerPortalData(identifier: {
  phoneE164?: string;
  email?: string;
}) {
  const state = await readStore();
  const normalizedPhone = identifier.phoneE164
    ? normalizeNgPhone(identifier.phoneE164)
    : "";
  const normalizedEmail = identifier.email?.trim().toLowerCase() ?? "";

  const matchesCustomer = (phone?: string, email?: string) => {
    if (normalizedPhone && phone && normalizeNgPhone(phone) === normalizedPhone) {
      return true;
    }
    if (normalizedEmail && email && email.trim().toLowerCase() === normalizedEmail) {
      return true;
    }
    return false;
  };

  const bookings = state.bookings.filter((b) =>
    matchesCustomer(b.customerPhoneE164, b.customerEmail)
  );
  const memberships = state.memberships.filter(
    (m) =>
      matchesCustomer(m.phoneE164, m.email) ||
      m.members.some((mem) => Boolean(normalizedPhone && mem.phoneE164 === normalizedPhone))
  );
  const cards = state.cards.filter(
    (c) =>
      matchesCustomer(c.ownerPhoneE164, c.ownerEmail) ||
      memberships.some((m) => m.id === c.membershipAccountId)
  );
  const loyalty = state.loyaltyAccounts.find((l) =>
    matchesCustomer(l.phoneE164, l.email)
  );
  const referrals = state.referrals.filter((r) =>
    Boolean(normalizedPhone && r.referrerPhoneE164 === normalizedPhone)
  );
  const feedback = state.feedback.filter((f) => {
    const contact = f.customerContact.trim().toLowerCase();
    return Boolean(
      (normalizedEmail && contact === normalizedEmail) ||
        (normalizedPhone && normalizeNgPhone(contact) === normalizedPhone)
    );
  });

  return {
    phoneE164: normalizedPhone || memberships[0]?.phoneE164 || loyalty?.phoneE164 || "",
    email: normalizedEmail || memberships[0]?.email || loyalty?.email || "",
    bookings,
    memberships,
    cards,
    loyalty: loyalty ?? null,
    referrals,
    feedback,
  };
}

export async function getAdminDashboardSnapshot(
  actorId: string,
  actorRole: StaffRole
) {
  const state = await readStore();

  // Specialist views: assigned bookings ONLY (no financial reports, no complaints!)
  const isSpecialist =
    actorRole !== "owner_admin" && actorRole !== "front_desk";

  const visibleBookings = isSpecialist
    ? state.bookings.filter((b) => b.assignedStaffId === actorId)
    : state.bookings;

  // NAMED-STAFF FIREWALL strictly enforced on server query!
  const visibleFeedback = isSpecialist
    ? []
    : state.feedback.filter((f) => f.namedStaffId !== actorId);

  const successfulPayments = state.payments.filter(
    (p) => p.status === "success"
  );
  const clubRevenueNgn = successfulPayments
    .filter((p) => p.purpose === "club_membership")
    .reduce((sum, p) => sum + p.amountNgn, 0);
  const giftRevenueNgn = successfulPayments
    .filter((p) => p.purpose === "gift_card")
    .reduce((sum, p) => sum + p.amountNgn, 0);

  const completedBookings = state.bookings.filter(
    (b) => b.status === "completed"
  );
  const memberVisitRevenueNgn = completedBookings
    .filter((b) => b.priceCategory === "member_reduced")
    .reduce((sum, b) => sum + b.priceChargedNgn, 0);
  const walkInVisitRevenueNgn = completedBookings
    .filter((b) => b.priceCategory === "full")
    .reduce((sum, b) => sum + b.priceChargedNgn, 0);

  return {
    backend: getDataBackendInfo(),
    staff: state.staff,
    catalogue: state.catalogue,
    clubTiers: state.clubTiers,
    settings: state.settings,
    inHouseQrToken: getInHouseSalonQrToken(
      state.settings.inHouseLoyaltyQrNonce ?? "BE2026"
    ),
    bookings: visibleBookings,
    memberships: isSpecialist ? [] : state.memberships,
    cards: isSpecialist ? [] : state.cards,
    payments: actorRole === "owner_admin" ? state.payments : [],
    loyaltyAccounts: isSpecialist ? [] : state.loyaltyAccounts,
    tillTokens: isSpecialist ? [] : state.tillTokens.slice(0, 10),
    referrals: isSpecialist ? [] : state.referrals,
    feedback: visibleFeedback,
    auditLogs: actorRole === "owner_admin" ? state.auditLogs.slice(0, 50) : [],
    reports:
      actorRole === "owner_admin" || actorRole === "front_desk"
        ? {
            totalBookings: state.bookings.length,
            activeClubMembers: state.memberships.filter(
              (m) => m.status === "active"
            ).length,
            pendingReferrals: state.referrals.filter(
              (r) => r.status === "pending"
            ).length,
            clubRevenueNgn,
            giftRevenueNgn,
            memberVisitRevenueNgn,
            walkInVisitRevenueNgn,
            giftCardsSold: state.cards.filter((c) => c.cardType === "gift")
              .length,
            giftCardsRedeemed: state.cards.filter(
              (c) => c.cardType === "gift" && c.status === "redeemed"
            ).length,
            giftCardsExpired: state.cards.filter(
              (c) => c.cardType === "gift" && c.status === "expired"
            ).length,
            loyaltyHalfPriceRewardsGiven: state.loyaltyAccounts.reduce(
              (sum, a) =>
                sum +
                a.events.filter((e) => e.eventType === "reward_redeemed_half")
                  .length,
              0
            ),
            loyaltyFreeRewardsGiven: state.loyaltyAccounts.reduce(
              (sum, a) =>
                sum +
                a.events.filter((e) => e.eventType === "reward_redeemed_free")
                  .length,
              0
            ),
            renewalsDueCount: state.memberships.filter((m) => {
              if (m.status !== "active" || !m.expiresAt) return false;
              const diffDays =
                (new Date(m.expiresAt).getTime() - Date.now()) / 86_400_000;
              return diffDays <= 7;
            }).length,
          }
        : null,
  };
}

export async function updateCatalogueItemByAdmin(input: {
  id: string;
  name: string;
  priceNgn: number;
  durationMinutes?: number;
  description?: string;
  actorId: string;
  actorName: string;
}): Promise<CatalogueItem> {
  return mutateStore((state) => {
    const item = state.catalogue.find((c) => c.id === input.id);
    if (!item) throw new Error("Catalogue item not found.");
    item.name = input.name.trim();
    item.priceNgn = Math.max(0, Math.round(input.priceNgn));
    if (typeof input.durationMinutes === "number") {
      item.durationMinutes = Math.max(5, Math.round(input.durationMinutes));
    }
    item.description = input.description?.trim() || undefined;

    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "catalogue.item_updated",
      "catalogue_item",
      item.id,
      `Price ₦${item.priceNgn}, duration ${item.durationMinutes ?? "-"}m`
    );
    return item;
  });
}

export async function updateClubTierByAdmin(input: {
  id: string;
  name: string;
  singlePriceNgn: number;
  familyPriceNgn: number;
  memberDiscountPercent: number;
  actorId: string;
  actorName: string;
}): Promise<ClubTierRecord> {
  return mutateStore((state) => {
    const tier = state.clubTiers.find((t) => t.id === input.id);
    if (!tier) throw new Error("Club tier not found.");
    tier.name = input.name.trim();
    tier.singlePriceNgn = Math.max(0, Math.round(input.singlePriceNgn));
    tier.familyPriceNgn = Math.max(0, Math.round(input.familyPriceNgn));
    tier.memberDiscountPercent = Math.min(
      90,
      Math.max(0, Math.round(input.memberDiscountPercent))
    );
    tier.isPricingConfirmed = true;

    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "club_tier.updated",
      "club_tier",
      tier.id,
      `${tier.name}: Single ₦${tier.singlePriceNgn}, Family ₦${tier.familyPriceNgn}`
    );
    return tier;
  });
}

export async function updateSettingsByAdmin(input: {
  address?: string;
  openingHours?: { days: string; hours: string }[];
  electronicLoyaltyEnabled?: boolean;
  onlineNonClubEarnsLoyalty?: boolean;
  personalClipperPriceNgn?: number;
  cardDeliveryFeeNgn?: number;
  maxFamilyMembers?: number;
  productOrdersInApp?: boolean;
  actorId: string;
  actorName: string;
}) {
  return mutateStore((state) => {
    if (typeof input.address === "string") state.settings.address = input.address;
    if (input.openingHours) state.settings.openingHours = input.openingHours;
    if (typeof input.electronicLoyaltyEnabled === "boolean")
      state.settings.electronicLoyaltyEnabled = input.electronicLoyaltyEnabled;
    if (typeof input.onlineNonClubEarnsLoyalty === "boolean")
      state.settings.onlineNonClubEarnsLoyalty = input.onlineNonClubEarnsLoyalty;
    if (typeof input.personalClipperPriceNgn === "number")
      state.settings.personalClipperPriceNgn = input.personalClipperPriceNgn;
    if (typeof input.cardDeliveryFeeNgn === "number")
      state.settings.cardDeliveryFeeNgn = input.cardDeliveryFeeNgn;
    if (typeof input.maxFamilyMembers === "number")
      state.settings.maxFamilyMembers = input.maxFamilyMembers;
    if (typeof input.productOrdersInApp === "boolean")
      state.settings.productOrdersInApp = input.productOrdersInApp;

    appendAudit(
      state,
      input.actorId,
      input.actorName,
      "settings.updated",
      "site_settings",
      "global"
    );
    return state.settings;
  });
}
