import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarCheck,
  CreditCard,
  Crown,
  Gift,
  MessageCircle,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { HomeCatalogueExplorer } from "@/components/HomeCatalogueExplorer";
import { SpotlightProductCard } from "@/components/SpotlightProductCard";
import { BOOKING_CATEGORIES } from "@/lib/catalogue";
import { BRAND } from "@/lib/config";
import { getPublicBootstrap } from "@/lib/store";
import { buildWhatsAppUrl, formatNaira } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { catalogue, clubTiers, settings, testimonials } =
    await getPublicBootstrap();

  const spotlightProduct =
    catalogue.find((c) => c.id === "pr-09") ?? catalogue[catalogue.length - 1];

  return (
    <div className="bg-white text-ink">
      {/* ===================================================================
          HERO SECTION (Inspired by Blade & Co. Editorial Framing)
         =================================================================== */}
      <section className="relative min-h-[680px] lg:min-h-[760px] flex items-end bg-navy-950 text-white overflow-hidden">
        <Image
          src="/images/hero-salon.jpg"
          alt="Born Elite Unisex Salon & Spa brushed gold scissors, navy clippers, wooden braiding comb, cream treatment jar, and spa towel on dark stone"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Crisp left-heavy deep navy scrim so display serif type stays legible */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-navy-950/35"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-32 sm:px-6 lg:px-8 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left Editorial Headline & Equal Male/Female Entry */}
            <div className="lg:col-span-7 space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-navy-900/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                Born Elite Unisex Salon &amp; Spa
              </p>

              <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                A Refined Salon Experience.{" "}
                <span className="text-gold-400 italic font-medium">
                  {BRAND.slogan}
                </span>
              </h1>

              <p className="max-w-xl text-base text-white/85 sm:text-lg leading-relaxed">
                Built equally for men and women who value their time: book barbing, shaving, and dreadlocks or hair braiding, wigging, nails, lashes, and spa rituals ahead online and step straight into your chair.
              </p>

              {/* Signature Pill + Circle Arrow CTA echoing reference */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 group"
                >
                  <span className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-navy-950 be-lift group-hover:bg-ivory-100">
                    Book an Appointment
                  </span>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-navy-950 be-lift group-hover:bg-gold-400">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>

                <Link
                  href="/club"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-navy-900/60 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  <Crown className="h-4 w-4 text-gold-400" />
                  Join Born Elite Club
                </Link>
              </div>

              {/* Direct Equal 50/50 Male & Female Entry Bar */}
              <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-white/65 mr-1 uppercase tracking-wider font-semibold">
                  Jump directly to:
                </span>
                <Link
                  href="/book?category=male"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white hover:border-gold-400 hover:text-gold-400"
                >
                  Male Grooming &amp; Cuts
                </Link>
                <Link
                  href="/book?category=female"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white hover:border-gold-400 hover:text-gold-400"
                >
                  Female Hair, Braids &amp; Nails
                </Link>
                <Link
                  href="/book?category=kids"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white hover:border-gold-400 hover:text-gold-400"
                >
                  Kids
                </Link>
                <Link
                  href="/book?category=spa"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white hover:border-gold-400 hover:text-gold-400"
                >
                  Spa &amp; Body
                </Link>
              </div>

              {/* Real Verified Highlights (Zero fake stats / zero AI faces) */}
              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 text-xs text-white/80">
                <a
                  href={`tel:${BRAND.phoneE164}`}
                  className="inline-flex items-center gap-1.5 hover:text-gold-400"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-400" />
                  Call / WhatsApp {BRAND.phoneDisplay}
                </a>
                <span className="text-white/40" aria-hidden="true">
                  •
                </span>
                <span>Zero-wait scheduled arrival</span>
                <span className="text-white/40" aria-hidden="true">
                  •
                </span>
                <span>Walk-ins remain welcome</span>
              </div>
            </div>

            {/* Right Floating White Spotlight Card (Adapted from Blade & Co.) */}
            <div className="lg:col-span-5 flex lg:justify-end">
              <SpotlightProductCard item={spotlightProduct} />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          4-COLUMN VALUE STRIP (Directly Below Hero — Matching Reference)
         =================================================================== */}
      <section className="border-b border-hairline bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-ivory-100 text-navy-900">
                <CalendarCheck className="h-5 w-5 text-gold-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Zero-Wait Booking
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Pick your service, date &amp; time with 30m &amp; 15m reminders.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-ivory-100 text-navy-900">
                <ShieldCheck className="h-5 w-5 text-gold-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Sterilised &amp; Safe
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Regularly sterilised tools plus optional personal club clippers.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-ivory-100 text-navy-900">
                <CreditCard className="h-5 w-5 text-gold-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Paystack Verified
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Server-verified card, bank transfer &amp; in-salon enrolment.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-ivory-100 text-navy-900">
                <MessageCircle className="h-5 w-5 text-gold-700" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Direct Concierge
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  <a
                    href={buildWhatsAppUrl("Hello Born Elite!")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-gold-500/60 hover:text-navy-900"
                  >
                    WhatsApp {BRAND.phoneDisplay}
                  </a>{" "}
                  for immediate help.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          ABOUT / STORY SPLIT SECTION (Matching Reference Editorial Rhythm)
         =================================================================== */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-ivory-100">
                <Scissors className="h-5 w-5 text-gold-700" />
              </div>

              <h2 className="font-serif text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">
                More Than a Visit.{" "}
                <span className="block text-navy-700">It’s Your Standard.</span>
              </h2>

              <p className="text-base text-muted leading-relaxed">
                Whether you are stepping in for a sharp fade and dye lining, signature Platinum braids, a custom frontal installation, or a Moroccan Hammam bath, Born Elite brings every specialist together under one roof.
              </p>

              <div className="pt-2">
                <Link
                  href="/book?category=female"
                  className="inline-flex items-center gap-3 group"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ivory-100 text-navy-900 be-lift group-hover:bg-gold-500">
                    <Sparkles className="h-4 w-4 text-gold-700 group-hover:text-navy-950" />
                  </span>
                  <span className="text-sm font-semibold text-navy-900 group-hover:text-gold-700">
                    Upload Hairstyle Reference &amp; Book
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-navy-900">
                  At Born Elite, Every Client Matters Equally
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  Female hair bookings let you share your exact hairstyle name, written notes, and inspiration photo directly to your stylist before arrival. Male grooming bookings keep your barber, blade hygiene, and schedule locked in without queue delays.
                </p>
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-hairline bg-navy-900">
                <Image
                  src="/images/story-tools.jpg"
                  alt="Born Elite gold shears, comb, glass serum dropper, and folded cotton towel on dark navy wood and slate"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          EQUAL 4-CATEGORY SHOWCASE (Male / Female / Kids / Spa & Body)
         =================================================================== */}
      <section className="bg-white pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                Unisex From the First Screen
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-navy-900">
                Choose Your Category
              </h2>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-700"
            >
              Open Guided Booking Flow
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BOOKING_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/book?category=${cat.id}`}
                className="group overflow-hidden rounded-2xl border border-hairline bg-white be-lift hover:border-gold-500"
              >
                <div className="relative aspect-[4/3] w-full bg-navy-900 overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={`${cat.label} services at Born Elite Unisex Salon & Spa`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold text-navy-900">
                      {cat.label}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-gold-700 transition-transform group-hover:translate-x-1" />
                  </div>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed">
                    {cat.tagline}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold text-navy-800">
                    {cat.highlights}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
          COMPLETE SECTION 14 CLICKABLE CATALOGUE (166 ITEMS)
         =================================================================== */}
      <HomeCatalogueExplorer
        items={catalogue}
        productOrdersInApp={settings.productOrdersInApp}
      />

      {/* ===================================================================
          CLUB, LOYALTY & GIFT CARDS — DEEP NAVY SHOWCASE BAND
         =================================================================== */}
      <section className="bg-navy-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Memberships, Rewards &amp; Gifting
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Three Ways to Enjoy More Every Visit
            </h2>
            <p className="mt-3 text-sm text-white/75 sm:text-base">
              Every card—Club ID, Walk-In Loyalty, and Gift Voucher—is issued with a unique scannable QR token and matching printed hard-copy format.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Club Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6">
              <div>
                <Crown className="h-7 w-7 text-gold-400" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Born Elite Club
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Join {clubTiers.map((t) => t.name).join(" or ")} for single or family cover. Enjoy reduced member pricing per visit, dry or wet mani/pedi tiers, and optional personal clippers.
                </p>
                <p className="mt-4 text-xs text-gold-400 font-semibold">
                  From {formatNaira(clubTiers[0]?.singlePriceNgn ?? 25000)} · Paystack Verified
                </p>
              </div>
              <Link
                href="/club"
                className="mt-6 inline-flex items-center justify-between rounded-full bg-gold-500 px-5 py-3 text-sm font-semibold text-navy-950 be-lift hover:bg-gold-400"
              >
                <span>Join via Paystack</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Loyalty & Referral Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6">
              <div>
                <Sparkles className="h-7 w-7 text-gold-400" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Loyalty &amp; 5-Referral Reward
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Walk-in clients earn 1 stamp per paid visit across male, female, and spa services: 5th visit is half price, 5th visit of Round 2 is a free qualifying service—or refer 5 friends for a free service.
                </p>
                <p className="mt-4 text-xs text-gold-400 font-semibold">
                  Staff-verified single-use till tokens &amp; printed cards
                </p>
              </div>
              <Link
                href="/loyalty"
                className="mt-6 inline-flex items-center justify-between rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white be-lift hover:border-gold-400"
              >
                <span>View Loyalty &amp; Referrals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Gift Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6">
              <div>
                <Gift className="h-7 w-7 text-gold-400" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Gift Cards (Digital &amp; Print)
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Buy a single-use Born Elite voucher for yourself or gift it to someone special. Valid for 90 days with unique QR verification at the till.
                </p>
                <p className="mt-4 text-xs text-gold-400 font-semibold">
                  Amount or service-based · 3-month validity
                </p>
              </div>
              <Link
                href="/gift-cards"
                className="mt-6 inline-flex items-center justify-between rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white be-lift hover:border-gold-400"
              >
                <span>Buy or Gift a Voucher</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          REAL PERMISSIONED TESTIMONIALS (ONLY SHOWN WHEN REAL CLIENT CONSENT EXISTS)
         =================================================================== */}
      <section className="bg-ivory-50 py-16 border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                Real Client Feedback (With Consent Only)
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                How Was Your Visit?
              </h2>
            </div>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white be-lift hover:bg-navy-800"
            >
              <span>Leave Feedback or Lodge a Complaint</span>
              <ArrowRight className="h-4 w-4 text-gold-400" />
            </Link>
          </div>

          {testimonials.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.slice(0, 6).map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-hairline bg-white p-5"
                >
                  <div className="flex items-center gap-1 text-gold-500">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-navy-900 leading-relaxed">
                    &ldquo;{t.message}&rdquo;
                  </p>
                  <p className="mt-3 text-xs font-semibold text-muted">
                    {t.customerName}
                    {t.serviceName ? ` · ${t.serviceName}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-hairline bg-white p-6 text-sm text-muted">
              No synthetic or placeholder testimonials are displayed here. Positive remarks submitted with explicit customer consent and approved by management appear automatically in this section.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
