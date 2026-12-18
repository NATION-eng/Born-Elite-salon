import type { BookingCategory, CatalogueItem } from "./catalogue";

export type StaffRole =
  | "owner_admin"
  | "front_desk"
  | "barber"
  | "stylist"
  | "spa_therapist"
  | "nail_tech"
  | "lash_tech"
  | "tattoo_artist";

export interface StaffProfile {
  id: string;
  name: string;
  role: StaffRole;
  roleLabel: string;
  specialty: string;
  categories: BookingCategory[];
  isBookable: boolean;
}

export interface BookingRecord {
  id: string;
  bookingRef: string;
  customerName: string;
  customerPhoneE164: string;
  customerEmail?: string;
  category: BookingCategory;
  serviceId: string;
  serviceNameSnapshot: string;
  addOnIds: string[];
  addOnNamesSnapshot: string[];
  priceAtBookingNgn: number;
  isFromPriceSnapshot: boolean;
  priceCategory:
    | "full"
    | "member_reduced"
    | "half_price_loyalty"
    | "free_loyalty_referral"
    | "gift_card_paid";
  priceChargedNgn: number;
  assignedStaffId?: string;
  assignedStaffName?: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: "booked" | "arrived" | "completed" | "cancelled" | "no_show";
  hairstyleName?: string;
  hairstyleDescription?: string;
  hairstylePhotoPath?: string;
  guardianName?: string;
  guardianPhoneE164?: string;
  consentAcceptedAt: string;
  notes?: string;
  createdAt: string;
}

export interface ClubTierRecord {
  id: string;
  name: string;
  singlePriceNgn: number;
  familyPriceNgn: number;
  durationMonths: number;
  memberDiscountPercent: number;
  haircutBenefit: string;
  maniPediBenefit: string;
  femaleBenefitNote: string;
  isPricingConfirmed: boolean;
}

export interface MembershipMemberRecord {
  id: string;
  fullName: string;
  phoneE164?: string;
  relationship: string;
  isMinor: boolean;
}

export interface MembershipAccountRecord {
  id: string;
  membershipNumber: string;
  fullName: string;
  phoneE164: string;
  email: string;
  tierId: string;
  tierName: string;
  membershipType: "single" | "family";
  members: MembershipMemberRecord[];
  personalClipperIncluded: boolean;
  clipperStorageStatus?: string;
  deliveryMethod: "delivery" | "pickup";
  deliveryAddress?: string;
  printFulfilmentStatus:
    | "queued"
    | "printing"
    | "ready_for_pickup"
    | "out_for_delivery"
    | "delivered";
  status: "pending" | "active" | "expired" | "suspended";
  enrolledVia: "paystack" | "cash" | "pos" | "bank_transfer";
  inSalonProofRef?: string;
  enrolledByStaffName?: string;
  startsAt?: string;
  expiresAt?: string;
  cardId?: string;
  createdAt: string;
}

export interface CardRecord {
  id: string;
  cardNumber: string;
  qrToken: string;
  cardType: "loyalty" | "gift" | "club_membership";
  status:
    | "stock_unassigned"
    | "issued_pending"
    | "active"
    | "redeemed"
    | "expired"
    | "cancelled"
    | "voided_refunded"
    | "replaced";
  ownerName: string;
  ownerPhoneE164?: string;
  ownerEmail?: string;
  tierName?: string;
  membershipType?: "single" | "family";
  membershipAccountId?: string;
  valueNgn?: number;
  serviceName?: string;
  buyerName?: string;
  holderName?: string;
  issuedAt: string;
  activatedAt?: string;
  redeemedAt?: string;
  redeemedByStaffName?: string;
  expiresAt?: string;
  replacedByCardId?: string;
  deactivationReason?: string;
}

export interface PaymentRecord {
  id: string;
  reference: string;
  purpose: "club_membership" | "gift_card" | "booking";
  channel: "paystack" | "cash" | "pos" | "bank_transfer";
  amountNgn: number;
  amountKobo: number;
  currency: "NGN";
  status: "pending" | "success" | "failed" | "abandoned" | "refunded" | "disputed";
  customerName: string;
  customerEmail: string;
  customerPhoneE164: string;
  membershipAccountId?: string;
  cardId?: string;
  paystackTransactionId?: string;
  verifiedAt?: string;
  recordedByStaffName?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface LoyaltyStampEvent {
  id: string;
  delta: 1 | -1;
  eventType:
    | "visit_stamp"
    | "reward_redeemed_half"
    | "reward_redeemed_free"
    | "manual_reversal";
  serviceName: string;
  reason?: string;
  verifiedByStaffName: string;
  createdAt: string;
}

export interface LoyaltyVoucher {
  id: string;
  code: string;
  type: "half_price" | "free_service" | "referral_free";
  label: string;
  status: "active" | "redeemed";
  issuedAt: string;
  expiresAt: string;
  redeemedAt?: string;
}

export interface LoyaltyAccountRecord {
  id: string;
  customerName: string;
  phoneE164: string;
  email?: string;
  cardNumber: string;
  qrToken: string;
  round: 1 | 2;
  paidStampsInRound: number;
  totalVerifiedVisits?: number;
  halfPriceRewardReady: boolean;
  freeServiceRewardReady: boolean;
  completedCycles: number;
  isFirstTimerPendingWelcome: boolean;
  vouchers?: LoyaltyVoucher[];
  events: LoyaltyStampEvent[];
  createdAt: string;
}

export interface DynamicTillToken {
  token: string;
  issuedByStaffId: string;
  issuedByStaffName: string;
  serviceName: string;
  expiresAt: string;
  consumedAt?: string;
  consumedByPhone?: string;
}

export interface ReferralRecord {
  id: string;
  referrerName: string;
  referrerPhoneE164: string;
  referredName: string;
  referredPhoneE164: string;
  firstVisitDate: string;
  evidenceNote?: string;
  thirdPartyConsentConfirmed: boolean;
  status: "pending" | "verified" | "rejected";
  reviewedByStaffName?: string;
  reviewedAt?: string;
  reviewReason?: string;
  createdAt: string;
}

export interface FeedbackNote {
  id: string;
  authorStaffId: string;
  authorStaffName: string;
  isInternal: boolean;
  body: string;
  createdAt: string;
}

export interface FeedbackRecord {
  id: string;
  referenceCode: string;
  type: "complaint" | "positive_remark";
  status: "new" | "in_review" | "responded" | "resolved" | "closed";
  customerName: string;
  customerContact: string;
  isAnonymous: boolean;
  serviceName?: string;
  visitDate?: string;
  rating: number;
  category: string;
  message: string;
  namedStaffId?: string;
  namedStaffName?: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  testimonialConsent: boolean;
  testimonialConsentAt?: string;
  testimonialPublished: boolean;
  testimonialRevokedAt?: string;
  firstRespondedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  notes: FeedbackNote[];
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  reason?: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface StoreState {
  staff: StaffProfile[];
  catalogue: CatalogueItem[];
  clubTiers: ClubTierRecord[];
  bookings: BookingRecord[];
  memberships: MembershipAccountRecord[];
  cards: CardRecord[];
  payments: PaymentRecord[];
  processedWebhookEvents: string[];
  loyaltyAccounts: LoyaltyAccountRecord[];
  tillTokens: DynamicTillToken[];
  referrals: ReferralRecord[];
  feedback: FeedbackRecord[];
  auditLogs: AuditLogRecord[];
  settings: {
    address: string;
    openingHours: { days: string; hours: string }[];
    electronicLoyaltyEnabled: boolean;
    onlineNonClubEarnsLoyalty: boolean;
    personalClipperPriceNgn: number;
    cardDeliveryFeeNgn: number;
    maxFamilyMembers: number;
    giftCardValidityDays: number;
    complaintFirstResponseSlaHours: number;
    complaintEscalationHours: number;
    productOrdersInApp: boolean;
    inHouseLoyaltyQrNonce?: string;
  };
}

export const INITIAL_STAFF: StaffProfile[] = [
  {
    id: "staff-owner",
    name: "Born Elite Management",
    role: "owner_admin",
    roleLabel: "Owner / Admin",
    specialty: "Salon Operations & Management",
    categories: ["male", "female", "kids", "spa"],
    isBookable: false,
  },
  {
    id: "staff-desk",
    name: "Reception & Front Desk",
    role: "front_desk",
    roleLabel: "Front Desk",
    specialty: "Bookings, Till Verification & Cards",
    categories: ["male", "female", "kids", "spa"],
    isBookable: false,
  },
  {
    id: "staff-barber-1",
    name: "Senior Barber (Station 1)",
    role: "barber",
    roleLabel: "Barber",
    specialty: "Cuts, Shaves, Dye Lining & Locks",
    categories: ["male", "kids"],
    isBookable: true,
  },
  {
    id: "staff-stylist-1",
    name: "Lead Female Stylist (Station 2)",
    role: "stylist",
    roleLabel: "Stylist",
    specialty: "Braiding, Wigging, Revamping & Cuts",
    categories: ["female", "kids"],
    isBookable: true,
  },
  {
    id: "staff-spa-1",
    name: "Spa, Nails & Lash Specialist",
    role: "spa_therapist",
    roleLabel: "Spa / Nail / Lash Tech",
    specialty: "Pedicure, Nails, Lashes, Massage & Facials",
    categories: ["spa", "female", "male"],
    isBookable: true,
  },
  {
    id: "staff-tattoo-1",
    name: "Brow & Tattoo Specialist",
    role: "tattoo_artist",
    roleLabel: "Tattoo & Brow Artist",
    specialty: "Microblading, Brow Lamination & Tattoos",
    categories: ["spa", "female", "male"],
    isBookable: true,
  },
];
