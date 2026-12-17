/**
 * Born Elite Unisex Salon & Spa — Full Section 14 Catalogue (PRD v1.8)
 * Exactly 166 items: 146 bookable services (14.1–14.11) + 20 products (14.12).
 * Includes all 8 "from" starting-price items.
 *
 * NOTE: Provisional durations (durationMinutes) & flagged items (gate0Flag)
 * are marked for client confirmation at Gate 0 (C-11 / CAT-01 to CAT-15).
 */

export type BookingCategory = "male" | "female" | "kids" | "spa";
export type CatalogueType = "service" | "product";

export interface CatalogueItem {
  id: string;
  prdSection: string;
  type: CatalogueType;
  category: BookingCategory | "product";
  /** Additional category tabs where unisex services also appear */
  sharedIn?: BookingCategory[];
  subcategory: string;
  name: string;
  priceNgn: number;
  isFromPrice?: boolean;
  /** Provisional duration until CAT-14 is signed off */
  durationMinutes?: number;
  description?: string;
  /** Controls whether Female hairstyle name/description/photo upload appears (C-13) */
  isHairService?: boolean;
  /** Marks add-on items like 3D nail design, charms, lash extras (CAT-09) */
  isAddOn?: boolean;
  /** Marks items requiring 18+ confirmation (Smirnoff Ice, permanent tattoo) */
  ageRestricted18Plus?: boolean;
  /** Marks services needing consultation / intake / aftercare consent */
  requiresConsent?: boolean;
  consentNote?: string;
  /** Internal Gate 0 review note (shown in Admin, not cluttering customer cards) */
  gate0Flag?: string;
  /** Unit label for multi-option products (e.g. "each") */
  priceUnit?: string;
}

export const BOOKING_CATEGORIES: {
  id: BookingCategory;
  label: string;
  shortLabel: string;
  tagline: string;
  highlights: string;
  image: string;
}[] = [
  {
    id: "male",
    label: "Male",
    shortLabel: "Male",
    tagline: "Precision cuts, clean shaves, locking & grooming.",
    highlights: "Barbing · Shaving · Dreadlocks · Weaving · Pedicure",
    image: "/images/category-male.jpg",
  },
  {
    id: "female",
    label: "Female",
    shortLabel: "Female",
    tagline: "Signature braids, wigging, cuts, revamping & nails.",
    highlights: "Haircuts · Braiding · Wigging · Nails · Lashes",
    image: "/images/category-female.jpg",
  },
  {
    id: "kids",
    label: "Kids",
    shortLabel: "Kids",
    tagline: "Gentle cuts and neat braids for young guests.",
    highlights: "Kids Cuts · Platinum, Diamond & Gold Braids",
    image: "/images/category-kids.jpg",
  },
  {
    id: "spa",
    label: "Spa & Body",
    shortLabel: "Spa & Body",
    tagline: "Massage, facials, waxing, lashes, brows & body rituals.",
    highlights: "Massage · Pedicure · Facials · Hammam · Waxing",
    image: "/images/category-spa.jpg",
  },
];

export const CATALOGUE: CatalogueItem[] = [
  // =========================================================================
  // 14.1 Male services (19 items)
  // =========================================================================
  { id: "m-01", prdSection: "14.1", type: "service", category: "male", subcategory: "Haircuts", name: "Basic Cut (simple trim/haircut)", priceNgn: 3000, durationMinutes: 30, isHairService: true },
  { id: "m-02", prdSection: "14.1", type: "service", category: "male", subcategory: "Haircuts", name: "Classy Cut (simple trim/haircut, hair wash)", priceNgn: 4000, durationMinutes: 40, isHairService: true },
  { id: "m-03", prdSection: "14.1", type: "service", category: "male", subcategory: "Haircuts", name: "Elite Cut (simple haircut with design, hair wash & dye lining)", priceNgn: 5000, durationMinutes: 45, isHairService: true },
  { id: "m-04", prdSection: "14.1", type: "service", category: "male", subcategory: "Haircuts", name: "Elite Special Cut (haircut with design, wash & foreign dye lining)", priceNgn: 6000, durationMinutes: 50, isHairService: true },
  { id: "m-05", prdSection: "14.1", type: "service", category: "male", subcategory: "Colour & Texture", name: "Dyeing of full hair (local dye only)", priceNgn: 2000, durationMinutes: 30, isHairService: true },
  { id: "m-06", prdSection: "14.1", type: "service", category: "male", subcategory: "Colour & Texture", name: "Spotting wave with cream kit", priceNgn: 15000, durationMinutes: 60, isHairService: true },
  { id: "m-07", prdSection: "14.1", type: "service", category: "male", subcategory: "Colour & Texture", name: "Jerry Curls", priceNgn: 15000, durationMinutes: 90, isHairService: true, gate0Flag: "CAT-10: Overlaps with 14.5 Jerry curls (₦15,000)" },
  { id: "m-08", prdSection: "14.1", type: "service", category: "male", subcategory: "Colour & Texture", name: "Hair Tinting", priceNgn: 15000, durationMinutes: 60, isHairService: true, gate0Flag: "CAT-10: Similar to 14.5 Tinting of hair (coloured) (₦15,000)" },
  { id: "m-09", prdSection: "14.1", type: "service", category: "male", subcategory: "Shaving & Lining", name: "Straight Clipper or Razor Shave", priceNgn: 1500, durationMinutes: 20 },
  { id: "m-10", prdSection: "14.1", type: "service", category: "male", subcategory: "Shaving & Lining", name: "Shaving and dye lining", priceNgn: 1500, durationMinutes: 25, gate0Flag: "CAT-02: Same price as plain shave (₦1,500) — confirm with client" },
  { id: "m-11", prdSection: "14.1", type: "service", category: "male", subcategory: "Shaving & Lining", name: "Tinting of braided hair lining", priceNgn: 4000, durationMinutes: 30, isHairService: true },
  { id: "m-12", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Men hair weaving all back (without attachment)", priceNgn: 5000, durationMinutes: 60, isHairService: true, gate0Flag: "CAT-03: Compare with 14.5 Female without attachment (₦3,500)" },
  { id: "m-13", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Men hair weaving all back (with attachment)", priceNgn: 15000, durationMinutes: 90, isHairService: true, gate0Flag: "CAT-03: 3x higher than 14.5 Female with attachment (₦5,000) — confirm" },
  { id: "m-14", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Classy relocking of Dreadlock", priceNgn: 18000, durationMinutes: 120, isHairService: true, gate0Flag: "CAT-10: Compare 14.5 Relocking of Dreadlock (₦18,000)" },
  { id: "m-15", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Neo-dreadlock of any kind", priceNgn: 50000, durationMinutes: 240, isHairService: true },
  { id: "m-16", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Relocking of Wig Lock", priceNgn: 25000, durationMinutes: 150, isHairService: true },
  { id: "m-17", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Relocking of Crochet Lock", priceNgn: 15000, durationMinutes: 120, isHairService: true },
  { id: "m-18", prdSection: "14.1", type: "service", category: "male", subcategory: "Weaving & Locks", name: "Relocking of Twist Lock", priceNgn: 15000, durationMinutes: 120, isHairService: true },
  { id: "m-19", prdSection: "14.1", type: "service", category: "male", sharedIn: ["spa"], subcategory: "Grooming", name: "Basic Pedicure for male", priceNgn: 15000, durationMinutes: 45, gate0Flag: "CAT-13: Compare 14.10 Basic Pedicure for Female (₦12,000)" },

  // =========================================================================
  // 14.2 Kids services (6 items)
  // =========================================================================
  { id: "k-01", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Cuts", name: "Basic Kids Cut (haircut and wash for children)", priceNgn: 2000, durationMinutes: 30, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023)." },
  { id: "k-02", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Cuts", name: "Elite Kids Cut (haircut, design, dye lining and wash for children)", priceNgn: 3000, durationMinutes: 40, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023)." },
  { id: "k-03", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Braids & Specials", name: "Kids hair (without attachment) — Born Elite Specials", priceNgn: 2500, durationMinutes: 45, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023)." },
  { id: "k-04", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Braids & Specials", name: "Born Elite Platinum Braids (Cut 2) — Kids", priceNgn: 7000, durationMinutes: 90, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023).", gate0Flag: "CAT-11: Clarify Cut 2 & kids age limit" },
  { id: "k-05", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Braids & Specials", name: "Born Elite Diamond Braids (Cut 3) — Kids", priceNgn: 5000, durationMinutes: 75, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023).", gate0Flag: "CAT-11: Clarify Cut 3 & kids age limit" },
  { id: "k-06", prdSection: "14.2", type: "service", category: "kids", subcategory: "Kids Braids & Specials", name: "Born Elite Gold Braids (Cut 4) — Kids", priceNgn: 3000, durationMinutes: 60, isHairService: true, requiresConsent: true, consentNote: "Parent/guardian consent required for Kids bookings (NDPA 2023).", gate0Flag: "CAT-11: Clarify Cut 4 & kids age limit" },

  // =========================================================================
  // 14.3 Female haircut (4 items)
  // =========================================================================
  { id: "fh-01", prdSection: "14.3", type: "service", category: "female", subcategory: "Female Haircut", name: "Simple haircut", priceNgn: 5000, durationMinutes: 40, isHairService: true },
  { id: "fh-02", prdSection: "14.3", type: "service", category: "female", subcategory: "Female Haircut", name: "Hair cut with design", priceNgn: 8000, durationMinutes: 50, isHairService: true, gate0Flag: "CAT-15: Standardise 'Hair cut' vs 'Haircut'" },
  { id: "fh-03", prdSection: "14.3", type: "service", category: "female", subcategory: "Female Haircut", name: "Haircut, design and dyeing", priceNgn: 10000, durationMinutes: 70, isHairService: true },
  { id: "fh-04", prdSection: "14.3", type: "service", category: "female", subcategory: "Female Haircut", name: "Haircut, design, dyeing & little tint", priceNgn: 15000, durationMinutes: 90, isHairService: true, gate0Flag: "CAT-15: Clarify 'little tint'" },

  // =========================================================================
  // 14.4 Female hair braiding (12 items)
  // =========================================================================
  { id: "fb-01", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Platinum Braids (Cut 2) — Small size", priceNgn: 18000, durationMinutes: 240, isHairService: true, gate0Flag: "CAT-11: Explain Cut 2 & attachment inclusion" },
  { id: "fb-02", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Platinum Braids (Cut 2) — Medium size", priceNgn: 15000, durationMinutes: 180, isHairService: true },
  { id: "fb-03", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Platinum Braids (Cut 2) — Big size", priceNgn: 12000, durationMinutes: 150, isHairService: true },
  { id: "fb-04", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Diamond Braids (Cut 3) — Small size", priceNgn: 15000, durationMinutes: 210, isHairService: true, gate0Flag: "CAT-11: Explain Cut 3 & attachment inclusion" },
  { id: "fb-05", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Diamond Braids (Cut 3) — Medium size", priceNgn: 13000, durationMinutes: 180, isHairService: true },
  { id: "fb-06", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Diamond Braids (Cut 3) — Big size", priceNgn: 10000, durationMinutes: 120, isHairService: true },
  { id: "fb-07", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Gold Braids (Cut 4) — Small size", priceNgn: 12000, durationMinutes: 180, isHairService: true, gate0Flag: "CAT-11: Explain Cut 4 & attachment inclusion" },
  { id: "fb-08", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Gold Braids (Cut 4) — Medium size", priceNgn: 10000, durationMinutes: 150, isHairService: true },
  { id: "fb-09", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Born Elite Gold Braids (Cut 4) — Big size", priceNgn: 8000, durationMinutes: 120, isHairService: true },
  { id: "fb-10", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Ghana Braids — Short", priceNgn: 10000, durationMinutes: 120, isHairService: true },
  { id: "fb-11", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Ghana Braids — Medium", priceNgn: 15000, durationMinutes: 150, isHairService: true },
  { id: "fb-12", prdSection: "14.4", type: "service", category: "female", subcategory: "Hair Braiding", name: "Ghana Braids — Long", priceNgn: 20000, durationMinutes: 210, isHairService: true },

  // =========================================================================
  // 14.5 Natural hair weaving, styling and Born Elite Specials (13 items)
  // =========================================================================
  { id: "nw-01", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Twist weaving", priceNgn: 8000, durationMinutes: 120, isHairService: true },
  { id: "nw-02", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Stitches weaving", priceNgn: 12000, durationMinutes: 150, isHairService: true },
  { id: "nw-03", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Female hair weaving all back (without attachment)", priceNgn: 3500, durationMinutes: 60, isHairService: true },
  { id: "nw-04", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Female hair weaving all back (with attachment)", priceNgn: 5000, durationMinutes: 90, isHairService: true },
  { id: "nw-05", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Female hair weaving with design (with attachment)", priceNgn: 8000, durationMinutes: 120, isHairService: true },
  { id: "nw-06", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Washing & drying", priceNgn: 2500, durationMinutes: 30, isHairService: true },
  { id: "nw-07", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Loosing of hair", priceNgn: 2000, durationMinutes: 45, isHairService: true, gate0Flag: "CAT-15: Confirm 'Loosing' vs 'Loosening'" },
  { id: "nw-08", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Retouching of hair", priceNgn: 3000, durationMinutes: 60, isHairService: true },
  { id: "nw-09", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Hair Treatment (dealing with lice in the hair)", priceNgn: 7000, durationMinutes: 60, isHairService: true, gate0Flag: "CAT-15: Consider discreet phrasing 'Anti-lice scalp treatment'" },
  { id: "nw-10", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Tinting of hair (coloured)", priceNgn: 15000, durationMinutes: 60, isHairService: true, gate0Flag: "CAT-10: Overlaps with 14.1 Hair Tinting (₦15,000)" },
  { id: "nw-11", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Jerry curls", priceNgn: 15000, durationMinutes: 90, isHairService: true, gate0Flag: "CAT-10: Duplicate of 14.1 Jerry Curls (₦15,000)" },
  { id: "nw-12", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Relocking of Dreadlock", priceNgn: 18000, durationMinutes: 120, isHairService: true, gate0Flag: "CAT-10: Compare 14.1 Classy relocking (₦18,000)" },
  { id: "nw-13", prdSection: "14.5", type: "service", category: "female", subcategory: "Weaving & Specials", name: "Scalp Treatment", priceNgn: 15000, durationMinutes: 60, isHairService: true },

  // =========================================================================
  // 14.6 Hair installation and wigging (12 items — 1 "from")
  // =========================================================================
  { id: "hw-01", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glue installation — Wig frontal installation", priceNgn: 35000, durationMinutes: 120, isHairService: true },
  { id: "hw-02", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glue installation — Packing gel with frontal", priceNgn: 25000, durationMinutes: 90, isHairService: true },
  { id: "hw-03", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glueless installation — Frontal", priceNgn: 15000, isFromPrice: true, durationMinutes: 90, isHairService: true },
  { id: "hw-04", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glueless installation — 5 x 7 closure", priceNgn: 9000, durationMinutes: 60, isHairService: true },
  { id: "hw-05", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glueless installation — 5 x 5 closure", priceNgn: 9000, durationMinutes: 60, isHairService: true },
  { id: "hw-06", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Glueless installation — 2 x 4 closure", priceNgn: 7000, durationMinutes: 45, isHairService: true },
  { id: "hw-07", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Hand wigging — Frontal", priceNgn: 12000, durationMinutes: 120, isHairService: true },
  { id: "hw-08", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Hand wigging — 5 x 5 closure", priceNgn: 9000, durationMinutes: 90, isHairService: true },
  { id: "hw-09", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Hand wigging — 2 x 4 closure", priceNgn: 7000, durationMinutes: 75, isHairService: true },
  { id: "hw-10", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Machine wigging — Frontal", priceNgn: 10000, durationMinutes: 90, isHairService: true },
  { id: "hw-11", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Machine wigging — 5 x 5 closure", priceNgn: 7000, durationMinutes: 60, isHairService: true },
  { id: "hw-12", prdSection: "14.6", type: "service", category: "female", subcategory: "Installation & Wigging", name: "Machine wigging — 2 x 4 closure", priceNgn: 5000, durationMinutes: 45, isHairService: true },

  // =========================================================================
  // 14.7 Revamping, styling and stretching of hair (15 items)
  // =========================================================================
  { id: "rs-01", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Revamping of human hair (bone straight) — Short", priceNgn: 12000, durationMinutes: 90, isHairService: true },
  { id: "rs-02", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Revamping of human hair (bone straight) — Medium", priceNgn: 15000, durationMinutes: 120, isHairService: true },
  { id: "rs-03", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Revamping of human hair (bone straight) — Long", priceNgn: 20000, durationMinutes: 150, isHairService: true },
  { id: "rs-04", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Styling — Pixie curl hair", priceNgn: 6000, durationMinutes: 45, isHairService: true, gate0Flag: "CAT-12: Distinguish from sized Pixie curl options" },
  { id: "rs-05", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Pixie curl — Short", priceNgn: 15000, durationMinutes: 90, isHairService: true },
  { id: "rs-06", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Pixie curl — Medium", priceNgn: 18000, durationMinutes: 120, isHairService: true },
  { id: "rs-07", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Pixie curl — Long", priceNgn: 25000, durationMinutes: 150, isHairService: true },
  { id: "rs-08", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Styling — Bouncy hair", priceNgn: 6000, durationMinutes: 45, isHairService: true, gate0Flag: "CAT-12: Distinguish from sized Bouncy hair options" },
  { id: "rs-09", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Bouncy hair — Short", priceNgn: 10000, durationMinutes: 75, isHairService: true },
  { id: "rs-10", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Bouncy hair — Medium", priceNgn: 13000, durationMinutes: 90, isHairService: true },
  { id: "rs-11", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Bouncy hair — Long", priceNgn: 18000, durationMinutes: 120, isHairService: true },
  { id: "rs-12", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Styling of curly wave", priceNgn: 6000, durationMinutes: 45, isHairService: true },
  { id: "rs-13", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Stretching of hair — Short", priceNgn: 5000, durationMinutes: 40, isHairService: true },
  { id: "rs-14", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Stretching of hair — Medium", priceNgn: 6000, durationMinutes: 50, isHairService: true },
  { id: "rs-15", prdSection: "14.7", type: "service", category: "female", subcategory: "Revamping & Styling", name: "Stretching of hair — Long", priceNgn: 8000, durationMinutes: 60, isHairService: true },

  // =========================================================================
  // 14.8 Nails (17 items — 1 "from")
  // =========================================================================
  { id: "nl-01", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Gel polish short", priceNgn: 10000, durationMinutes: 45 },
  { id: "nl-02", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Gel polish medium", priceNgn: 12000, durationMinutes: 60 },
  { id: "nl-03", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Gel polish long", priceNgn: 18000, durationMinutes: 75 },
  { id: "nl-04", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Acrylic short", priceNgn: 13000, durationMinutes: 60 },
  { id: "nl-05", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Acrylic medium", priceNgn: 15000, durationMinutes: 75 },
  { id: "nl-06", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Acrylic long", priceNgn: 20000, durationMinutes: 90 },
  { id: "nl-07", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Hand nails — Acrylic extra long", priceNgn: 25000, durationMinutes: 120 },
  { id: "nl-08", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Extra/complex nails design", priceNgn: 5000, isFromPrice: true, durationMinutes: 30, isAddOn: true },
  { id: "nl-09", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Nail cleaning (dry pedicure with top coat)", priceNgn: 3000, durationMinutes: 30, gate0Flag: "CAT-01: Listed under Hand nails — verify typo for 'manicure' vs duplicate 14.10 Dry Manicure" },
  { id: "nl-10", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Toe nails — Plain gel on small toe", priceNgn: 5000, durationMinutes: 30, gate0Flag: "CAT-04: Confirm small toe (4 small toes?) vs Big toe (₦2,500) vs All toes (₦6,000)" },
  { id: "nl-11", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Toe nails — Big toe", priceNgn: 2500, durationMinutes: 20, gate0Flag: "CAT-04: Clarify gel vs acrylic" },
  { id: "nl-12", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Toe nails — All toes", priceNgn: 6000, durationMinutes: 40, gate0Flag: "CAT-04: Clarify gel vs acrylic" },
  { id: "nl-13", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Toe nails — Plain acrylic, all toes", priceNgn: 10000, durationMinutes: 60 },
  { id: "nl-14", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Toe nail cleaning (dry pedicure with top coat)", priceNgn: 3500, durationMinutes: 30 },
  { id: "nl-15", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Extra design — 3D", priceNgn: 2000, durationMinutes: 15, isAddOn: true, gate0Flag: "CAT-09: Confirm per-nail vs per-set" },
  { id: "nl-16", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Extra design — Charms", priceNgn: 200, durationMinutes: 10, isAddOn: true, gate0Flag: "CAT-09: Confirm per-charm vs per-nail" },
  { id: "nl-17", prdSection: "14.8", type: "service", category: "female", subcategory: "Nails", name: "Extra design — Nail art", priceNgn: 600, durationMinutes: 15, isAddOn: true, gate0Flag: "CAT-09: Confirm per-nail vs per-set" },

  // =========================================================================
  // 14.9 Spa, lashes, brows, tattoo and body (20 items — 6 "from")
  // =========================================================================
  { id: "sp-01", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Classic", priceNgn: 12000, durationMinutes: 90 },
  { id: "sp-02", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Hybrid", priceNgn: 18000, durationMinutes: 105 },
  { id: "sp-03", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Volume lash", priceNgn: 25000, durationMinutes: 120 },
  { id: "sp-04", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Mega volume", priceNgn: 28000, durationMinutes: 150 },
  { id: "sp-05", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Wet look or doll (open eye)", priceNgn: 28000, durationMinutes: 120 },
  { id: "sp-06", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extensions — Cluster lash (without extras)", priceNgn: 10000, durationMinutes: 45 },
  { id: "sp-07", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Lash extras (e.g. wispy)", priceNgn: 6000, durationMinutes: 20, isAddOn: true, gate0Flag: "CAT-09: Confirm add-on pairing" },
  { id: "sp-08", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Microblading — Classic", priceNgn: 30000, durationMinutes: 120, requiresConsent: true, consentNote: "Semi-permanent brow procedure — intake consultation & aftercare consent required." },
  { id: "sp-09", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Microblading — Ombre", priceNgn: 50000, durationMinutes: 150, requiresConsent: true, consentNote: "Semi-permanent brow procedure — intake consultation & aftercare consent required." },
  { id: "sp-10", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Microblading — Combination brows", priceNgn: 40000, durationMinutes: 150, requiresConsent: true, consentNote: "Semi-permanent brow procedure — intake consultation & aftercare consent required." },
  { id: "sp-11", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Brow lamination", priceNgn: 10000, durationMinutes: 45 },
  { id: "sp-12", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Lashes & Brows", name: "Brow lamination and tint", priceNgn: 15000, durationMinutes: 60 },
  { id: "sp-13", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Non-permanent tattoo — Simple", priceNgn: 15000, isFromPrice: true, durationMinutes: 45, requiresConsent: true, consentNote: "Final price depends on design size & placement. Consultation required." },
  { id: "sp-14", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Non-permanent tattoo — Complex", priceNgn: 25000, isFromPrice: true, durationMinutes: 75, requiresConsent: true, consentNote: "Final price depends on design size & placement. Consultation required." },
  { id: "sp-15", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Non-permanent tattoo — Double complex design", priceNgn: 50000, isFromPrice: true, durationMinutes: 120, requiresConsent: true, consentNote: "Final price depends on design size & placement. Consultation required." },
  { id: "sp-16", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Permanent tattoo — Simple", priceNgn: 30000, isFromPrice: true, durationMinutes: 90, ageRestricted18Plus: true, requiresConsent: true, consentNote: "18+ only. Requires consultation, deposit policy confirmation, and signed aftercare consent." },
  { id: "sp-17", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Permanent tattoo — Complex", priceNgn: 150000, isFromPrice: true, durationMinutes: 180, ageRestricted18Plus: true, requiresConsent: true, consentNote: "18+ only. Requires consultation, deposit policy confirmation, and signed aftercare consent." },
  { id: "sp-18", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Tattoo", name: "Permanent tattoo — Double complex design", priceNgn: 500000, isFromPrice: true, durationMinutes: 300, ageRestricted18Plus: true, requiresConsent: true, consentNote: "18+ only. High-value booking — mandatory consultation, deposit & signed aftercare consent." },
  { id: "sp-19", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Body Rituals", name: "Body steaming/scrub", priceNgn: 45000, durationMinutes: 75 },
  { id: "sp-20", prdSection: "14.9", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Body Rituals", name: "Moroccan Hamman bath", priceNgn: 45000, durationMinutes: 90, gate0Flag: "CAT-15: Standard spelling is 'Moroccan Hammam bath'" },

  // =========================================================================
  // 14.10 Massage, manicure, pedicure and facials (18 items)
  // =========================================================================
  { id: "ms-01", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "Swedish Massage", priceNgn: 25000, durationMinutes: 60 },
  { id: "ms-02", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "Deep tissue Massage", priceNgn: 30000, durationMinutes: 60, gate0Flag: "CAT-15: Capitalisation consistency" },
  { id: "ms-03", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "Reflexology (foot) massage", priceNgn: 10000, durationMinutes: 30 },
  { id: "ms-04", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "G5 Massage (fat burner)", priceNgn: 45000, durationMinutes: 60 },
  { id: "ms-05", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "Head / scalp massage", priceNgn: 10000, durationMinutes: 30 },
  { id: "ms-06", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Massage", name: "Hand massage", priceNgn: 5000, durationMinutes: 20 },
  { id: "ms-07", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Massage", name: "Pregnancy massage (back, foot, leg & shoulders)", priceNgn: 25000, durationMinutes: 60, requiresConsent: true, consentNote: "Please confirm pregnancy trimester & health readiness during intake.", gate0Flag: "CAT-13: Add trimester/intake check" },
  { id: "ms-08", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Manicure & Pedicure", name: "Dry Manicure", priceNgn: 3000, durationMinutes: 30, gate0Flag: "CAT-01 / D-01: Confirm club Premium tier mapping" },
  { id: "ms-09", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Manicure & Pedicure", name: "Wet Manicure", priceNgn: 6000, durationMinutes: 45, gate0Flag: "D-01: Confirm club Higher tier mapping" },
  { id: "ms-10", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Manicure & Pedicure", name: "Basic Pedicure for Female", priceNgn: 12000, durationMinutes: 45, gate0Flag: "CAT-13: Compare 14.1 Male Pedicure (₦15,000)" },
  { id: "ms-11", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Manicure & Pedicure", name: "Jelly Pedicure", priceNgn: 18000, durationMinutes: 60 },
  { id: "ms-12", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Manicure & Pedicure", name: "Fruit & Yogurt Luxury Pedicure", priceNgn: 25000, durationMinutes: 75 },
  { id: "ms-13", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Manicure & Pedicure", name: "Wax Pedicure", priceNgn: 30000, durationMinutes: 75 },
  { id: "ms-14", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Facials", name: "Basic facials (with facial mask)", priceNgn: 6000, durationMinutes: 40 },
  { id: "ms-15", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Facials", name: "Deep facial", priceNgn: 18000, durationMinutes: 60 },
  { id: "ms-16", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Facials", name: "Deep cleansing facial", priceNgn: 25000, durationMinutes: 75 },
  { id: "ms-17", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Facials", name: "Dermaplaning", priceNgn: 25000, durationMinutes: 60 },
  { id: "ms-18", prdSection: "14.10", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Facials", name: "Acne facials", priceNgn: 22000, durationMinutes: 60 },

  // =========================================================================
  // 14.11 Waxing and teeth enhancement (10 items)
  // =========================================================================
  { id: "wx-01", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Full body waxing", priceNgn: 40000, durationMinutes: 90 },
  { id: "wx-02", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Leg waxing", priceNgn: 25000, durationMinutes: 45 },
  { id: "wx-03", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Hand waxing", priceNgn: 15000, durationMinutes: 30, gate0Flag: "CAT-15: Confirm hand vs full arm" },
  { id: "wx-04", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Waxing", name: "Brazilian waxing", priceNgn: 13000, durationMinutes: 40 },
  { id: "wx-05", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Chin waxing", priceNgn: 6500, durationMinutes: 20 },
  { id: "wx-06", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Chest waxing", priceNgn: 5000, durationMinutes: 25 },
  { id: "wx-07", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Waxing", name: "Armpit waxing", priceNgn: 5000, durationMinutes: 20 },
  { id: "wx-08", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["female"], subcategory: "Waxing", name: "Bikini waxing", priceNgn: 7000, durationMinutes: 30 },
  { id: "wx-09", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Teeth Enhancement", name: "Teeth whitening", priceNgn: 30000, durationMinutes: 60, requiresConsent: true, consentNote: "Cosmetic teeth enhancement — confirm suitability & consultation prior to treatment.", gate0Flag: "CAT-06: Confirm cosmetic scope & disclaimer" },
  { id: "wx-10", prdSection: "14.11", type: "service", category: "spa", sharedIn: ["male", "female"], subcategory: "Teeth Enhancement", name: "Teeth braces", priceNgn: 35000, durationMinutes: 90, requiresConsent: true, consentNote: "Subject to clinical/regulatory scope confirmation and signed consent.", gate0Flag: "CAT-06: Verify practitioner qualification & regulatory scope" },

  // =========================================================================
  // 14.12 Product sales (20 items)
  // =========================================================================
  { id: "pr-01", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "Attachment", priceNgn: 3700 },
  { id: "pr-02", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "French curls", priceNgn: 6000 },
  { id: "pr-03", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "Kinky attachment", priceNgn: 3800 },
  { id: "pr-04", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "Brazilian wool", priceNgn: 500 },
  { id: "pr-05", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "Baby wool", priceNgn: 500 },
  { id: "pr-06", prdSection: "14.12", type: "product", category: "product", subcategory: "Hair Supplies", name: "Bobby wool", priceNgn: 500 },
  { id: "pr-07", prdSection: "14.12", type: "product", category: "product", subcategory: "Accessories & Care", name: "Earring", priceNgn: 3000 },
  { id: "pr-08", prdSection: "14.12", type: "product", category: "product", subcategory: "Accessories & Care", name: "Edge control", priceNgn: 2000 },
  { id: "pr-09", prdSection: "14.12", type: "product", category: "product", subcategory: "Accessories & Care", name: "Natural hair treatment", priceNgn: 2000 },
  { id: "pr-10", prdSection: "14.12", type: "product", category: "product", subcategory: "Accessories & Care", name: "Hair relaxer", priceNgn: 1500 },
  { id: "pr-11", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks", name: "Water 50cl", priceNgn: 300 },
  { id: "pr-12", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks", name: "Water 75cl", priceNgn: 350 },
  { id: "pr-13", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks", name: "Soft drinks (pet bottle)", priceNgn: 500, gate0Flag: "CAT-08: Compare with Can drinks (₦1,500)" },
  { id: "pr-14", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks", name: "Can Coke / Fanta / Sprite / Fayrouz / Schweppes", priceNgn: 1500, priceUnit: "each", gate0Flag: "CAT-08: 3x PET bottle price; split into flavour SKUs if in-app" },
  { id: "pr-15", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks", name: "Smirnoff Ice", priceNgn: 2000, ageRestricted18Plus: true, gate0Flag: "CAT-05: Alcohol — confirm 18+ gate or in-salon only" },
  { id: "pr-16", prdSection: "14.12", type: "product", category: "product", subcategory: "Drinks & Refreshments", name: "Hollandia Yogurt", priceNgn: 2000 },
  { id: "pr-17", prdSection: "14.12", type: "product", category: "product", subcategory: "Refreshments", name: "Parfait — big cup", priceNgn: 5000 },
  { id: "pr-18", prdSection: "14.12", type: "product", category: "product", subcategory: "Refreshments", name: "Parfait — small cup", priceNgn: 4000 },
  { id: "pr-19", prdSection: "14.12", type: "product", category: "product", subcategory: "Refreshments", name: "Banana bread cake", priceNgn: 1500 },
  { id: "pr-20", prdSection: "14.12", type: "product", category: "product", subcategory: "Refreshments", name: "Chin chin", priceNgn: 1000 },
];

export const SERVICES = CATALOGUE.filter((item) => item.type === "service");
export const PRODUCTS = CATALOGUE.filter((item) => item.type === "product");
export const FROM_PRICE_SERVICES = SERVICES.filter((item) => item.isFromPrice);

export function getItemsForCategory(category: BookingCategory | "product"): CatalogueItem[] {
  if (category === "product") return PRODUCTS;
  return SERVICES.filter(
    (s) => s.category === category || (s.sharedIn && s.sharedIn.includes(category))
  );
}

export function getCatalogueItemById(id: string): CatalogueItem | undefined {
  return CATALOGUE.find((item) => item.id === id);
}
