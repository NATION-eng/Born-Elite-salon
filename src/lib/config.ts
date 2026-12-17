/**
 * Born Elite Unisex Salon & Spa — Centralized Gate 0 Config
 * Values marked with `isConfirmed: false` are provisional defaults ready for
 * instant replacement once the client signs off Section 17 / Table 17.1.
 */

export const BRAND = {
  name: "Born Elite Unisex Salon & Spa",
  shortName: "Born Elite",
  slogan: "Elite looks for everyone....",
  phoneDisplay: "0814 874 1382",
  phoneE164: "+2348148741382",
  whatsappNumber: "2348148741382",
  email: "borneliteunisexsalon@gmail.com",
  socialHandle: "@borneliteunisexsalon",
  socials: {
    instagram: "https://instagram.com/borneliteunisexsalon",
    facebook: "https://facebook.com/borneliteunisexsalon",
    youtube: "https://youtube.com/@borneliteunisexsalon",
    twitter: "https://x.com/borneliteunisexsalon",
  },
  currency: "NGN",
  currencySymbol: "₦",
  timezone: "Africa/Lagos",
  address: "Salon street address to be confirmed before launch (Gate 0 — D-13)",
  openingHours: [
    { days: "Monday – Saturday", hours: "9:00 AM – 8:00 PM (To confirm)" },
    { days: "Sunday", hours: "12:00 PM – 7:00 PM (To confirm)" },
  ],
  isAddressConfirmed: false,
} as const;

export const GATE0_DEFAULTS = {
  // C-01 / C-02 & D-01: Provisional Club Tier pricing (server reads DB first when live)
  clubTiers: [
    {
      id: "premium",
      name: "Premium",
      isNameConfirmed: true,
      singlePriceNgn: 25000,
      familyPriceNgn: 55000,
      durationMonths: 1,
      memberDiscountPercent: 20,
      haircutBenefit: "Core benefit (reduced member rate per visit)",
      maniPediBenefit: "Dry service — normal nail cutting & care (dry pedicure/manicure)",
      femaleBenefitNote: "Reduced member rate on qualifying hair, braiding, nails, lashes & spa (C-01/C-02)",
      isPricingConfirmed: false,
    },
    {
      id: "higher",
      name: "Elite Platinum",
      isNameConfirmed: false,
      singlePriceNgn: 45000,
      familyPriceNgn: 95000,
      durationMonths: 1,
      memberDiscountPercent: 30,
      haircutBenefit: "Core benefit (reduced member rate per visit)",
      maniPediBenefit: "Full wet service — complete wet pedicure & manicure package",
      femaleBenefitNote: "Priority slots + reduced member rate on qualifying hair, braiding, nails, lashes & spa (C-01/C-02)",
      isPricingConfirmed: false,
    },
  ],
  personalClipperPriceNgn: 18000,
  personalClipperConfirmed: false,
  cardDeliveryFeeNgn: 3000,
  cardDeliveryFeeConfirmed: false,
  maxFamilyMembers: 4,
  giftCardDefaultValidityDays: 90,
  giftCardPresetsNgn: [10000, 20000, 35000, 50000, 100000],
  // C-04: Set true once client approves Paystack for bookings/gift cards
  paystackForGiftCardsEnabled: true,
  paystackForBookingsEnabled: false,
  // C-05: Walk-in vs non-club online loyalty
  onlineNonClubEarnsLoyalty: false,
  // C-06 / Sec 9: Electronic QR loyalty (requires staff confirmation or single-use till token)
  electronicLoyaltyEnabled: true,
  // D-11 / Sec 10: Complaint SLA hours (overdue highlight)
  complaintFirstResponseSlaHours: 24,
  complaintEscalationHours: 72,
  // Upload pipeline limits (C-13)
  maxHairstyleUploadBytes: 5 * 1024 * 1024, // 5 MB
  allowedUploadTypes: ["image/jpeg", "image/png", "image/webp"],
  // Rebooking nudge intervals (days)
  nudgeIntervalsDays: {
    male: 21,
    female: 42,
    kids: 28,
    spa: 35,
  },
} as const;

export const UPLOAD_RULES = {
  maxBytes: GATE0_DEFAULTS.maxHairstyleUploadBytes,
  acceptAttr: "image/jpeg,image/png,image/webp,image/heic,image/heif",
  bucketName: "hairstyle-uploads",
} as const;
