import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const catalogueModule = await import(
  pathToFileURL(path.resolve(process.cwd(), "src/lib/catalogue.ts")).href
);
const configModule = await import(
  pathToFileURL(path.resolve(process.cwd(), "src/lib/config.ts")).href
);

function sqlStr(val) {
  if (val === null || val === undefined) return "null";
  return `'${String(val).replaceAll("'", "''")}'`;
}

function sqlArr(arr) {
  if (!arr || arr.length === 0) return "'{}'";
  return `array[${arr.map(sqlStr).join(", ")}]`;
}

const lines = [
  "-- ============================================================================",
  "-- Born Elite Unisex Salon & Spa — Auto-generated Seed Data (166 Catalogue Items)",
  "-- Generated from src/lib/catalogue.ts and src/lib/config.ts",
  "-- ============================================================================",
  "",
];

catalogueModule.CATALOGUE.forEach((item, index) => {
  lines.push(
    `insert into public.catalogue_items (id, prd_section, type, category, shared_in, subcategory, name, price_ngn, is_from_price, duration_minutes, description, is_hair_service, is_add_on, age_restricted_18_plus, requires_consent, consent_note, gate0_flag, price_unit, sort_order) values (${sqlStr(
      item.id
    )}, ${sqlStr(item.prdSection)}, ${sqlStr(item.type)}::public.catalogue_type, ${sqlStr(
      item.category
    )}, ${sqlArr(item.sharedIn)}, ${sqlStr(item.subcategory)}, ${sqlStr(
      item.name
    )}, ${item.priceNgn}, ${Boolean(item.isFromPrice)}, ${
      item.durationMinutes ?? "null"
    }, ${sqlStr(item.description)}, ${Boolean(item.isHairService)}, ${Boolean(
      item.isAddOn
    )}, ${Boolean(item.ageRestricted18Plus)}, ${Boolean(
      item.requiresConsent
    )}, ${sqlStr(item.consentNote)}, ${sqlStr(item.gate0Flag)}, ${sqlStr(
      item.priceUnit
    )}, ${index + 1}) on conflict (id) do update set name = excluded.name, price_ngn = excluded.price_ngn, is_from_price = excluded.is_from_price, duration_minutes = excluded.duration_minutes, shared_in = excluded.shared_in, is_hair_service = excluded.is_hair_service, is_add_on = excluded.is_add_on, age_restricted_18_plus = excluded.age_restricted_18_plus, requires_consent = excluded.requires_consent, consent_note = excluded.consent_note, gate0_flag = excluded.gate0_flag, sort_order = excluded.sort_order;`
  );
});

lines.push("");
for (const tier of configModule.GATE0_DEFAULTS.clubTiers) {
  lines.push(
    `insert into public.club_tiers (id, name, single_price_ngn, family_price_ngn, duration_months, member_discount_percent, haircut_benefit, mani_pedi_benefit, female_benefit_note, is_confirmed) values (${sqlStr(
      tier.id
    )}, ${sqlStr(tier.name)}, ${tier.singlePriceNgn}, ${tier.familyPriceNgn}, ${
      tier.durationMonths
    }, ${tier.memberDiscountPercent}, ${sqlStr(tier.haircutBenefit)}, ${sqlStr(
      tier.maniPediBenefit
    )}, ${sqlStr(tier.femaleBenefitNote)}, ${Boolean(
      tier.isPricingConfirmed
    )}) on conflict (id) do update set name = excluded.name, single_price_ngn = excluded.single_price_ngn, family_price_ngn = excluded.family_price_ngn, haircut_benefit = excluded.haircut_benefit, mani_pedi_benefit = excluded.mani_pedi_benefit, female_benefit_note = excluded.female_benefit_note;`
  );
}

lines.push("");
lines.push(
  `insert into public.site_settings (key, value) values ('brand_and_gate0', ${sqlStr(
    JSON.stringify({
      brand: configModule.BRAND,
      defaults: configModule.GATE0_DEFAULTS,
    })
  )}::jsonb) on conflict (key) do nothing;`
);

await fs.writeFile(
  path.resolve(process.cwd(), "supabase/seed.sql"),
  lines.join("\n") + "\n",
  "utf8"
);

console.log(
  `Generated supabase/seed.sql with ${catalogueModule.CATALOGUE.length} catalogue items and ${configModule.GATE0_DEFAULTS.clubTiers.length} club tiers.`
);
