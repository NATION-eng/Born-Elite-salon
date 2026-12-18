"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useHydratedReducedMotion } from "./motion/useHydratedReducedMotion";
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
import {
  CountUpNumber,
  GlassImageScale,
  HorizontalGlideTrack,
  LineReveal,
  MagneticButton,
  ParallaxPane,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/GlassPrimitives";
import { SpotlightProductCard } from "@/components/SpotlightProductCard";
import { BOOKING_CATEGORIES, type CatalogueItem } from "@/lib/catalogue";
import { BRAND } from "@/lib/config";
import type { ClubTierRecord } from "@/lib/types";
import { DURATION, EASE_GLASS, VIEWPORT_ONCE } from "@/lib/motion";
import { buildWhatsAppUrl } from "@/lib/utils";

interface PublicTestimonial {
  id: string;
  customerName: string;
  serviceName?: string;
  rating: number;
  message: string;
  createdAt: string;
}

interface HomeShowcaseSectionsProps {
  spotlightProduct: CatalogueItem;
  clubTiers: ClubTierRecord[];
  testimonials: PublicTestimonial[];
  children: React.ReactNode; // HomeCatalogueExplorer injected cleanly between sections
}

export function HomeShowcaseSections({
  spotlightProduct,
  clubTiers,
  testimonials,
  children,
}: HomeShowcaseSectionsProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useHydratedReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Layered glass parallax inside hero (background moves gently slower; spotlight & text drift separately)
  const bgY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const bgScale = useTransform(heroScroll, [0, 1], [1.02, 1.1]);
  const copyY = useTransform(heroScroll, [0, 1], [0, 34]);
  const cardY = useTransform(heroScroll, [0, 1], [0, -28]);

  return (
    <div className="bg-white text-ink">
      {/* ===================================================================
          HERO: CINEMATIC LAYERED GLASS ENTRANCE + SLOW PARALLAX
         =================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[700px] lg:min-h-[800px] flex items-end bg-navy-950 text-white overflow-hidden"
      >
        <motion.div
          style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/hero-salon.jpg"
            alt="Born Elite Unisex Salon & Spa brushed gold scissors, navy clippers, wooden braiding comb, cream treatment jar, and spa towel on dark stone"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>

        {/* Deep navy glass veils + soft bottom edge cross-fade into value strip */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/72 to-navy-950/25"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/35"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6 lg:px-8 lg:pb-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            {/* Sequential Hero Copy + Equal Male/Female Entry */}
            <motion.div
              style={prefersReduced ? undefined : { y: copyY }}
              className="lg:col-span-7 space-y-6 will-change-transform"
            >
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_GLASS }}
                className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-navy-900/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400 backdrop-blur-xs"
              >
                Born Elite Unisex Salon &amp; Spa
              </motion.p>

              <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                <LineReveal immediate delay={0.08}>
                  A Refined Salon Experience.
                </LineReveal>
                <LineReveal immediate delay={0.2} className="text-gold-400 italic font-medium mt-1">
                  {BRAND.slogan}
                </LineReveal>
              </h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.28, ease: EASE_GLASS }}
                className="max-w-xl text-base text-white/85 sm:text-lg leading-relaxed"
              >
                Built equally for men and women who value their time: book barbing, shaving, and dreadlocks or hair braiding, wigging, nails, lashes, and spa rituals ahead online and step straight into your chair.
              </motion.p>

              {/* Magnetic Pull ONLY on Primary Booking CTA */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.36, ease: EASE_GLASS }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <MagneticButton>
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
                </MagneticButton>

                <Link
                  href="/club"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-navy-900/60 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  <Crown className="h-4 w-4 text-gold-400" />
                  Join Born Elite Club
                </Link>
              </motion.div>

              {/* Direct Equal Male / Female / Kids / Spa Entry Pills */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.44, ease: EASE_GLASS }}
                className="pt-2 flex flex-wrap items-center gap-2 text-xs"
              >
                <span className="text-white/65 mr-1 uppercase tracking-wider font-semibold">
                  Jump directly to:
                </span>
                <Link
                  href="/book?category=male"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  Male Grooming &amp; Cuts
                </Link>
                <Link
                  href="/book?category=female"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  Female Hair, Braids &amp; Nails
                </Link>
                <Link
                  href="/book?category=kids"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  Kids
                </Link>
                <Link
                  href="/book?category=spa"
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-medium text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  Spa &amp; Body
                </Link>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.52, ease: EASE_GLASS }}
                className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 text-xs text-white/80"
              >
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
              </motion.div>
            </motion.div>

            {/* Floating Spotlight Care Card (Counter-Parallax Pane) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.34, ease: EASE_GLASS }}
              style={prefersReduced ? undefined : { y: cardY }}
              className="lg:col-span-5 flex lg:justify-end will-change-transform"
            >
              <SpotlightProductCard item={spotlightProduct} />
            </motion.div>
          </div>
        </div>

        {/* Seamless frosted bottom fade into next surface — no sharp cut */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-b from-transparent to-white/95"
        />
      </section>

      {/* ===================================================================
          4-COLUMN FROSTED VALUE STRIP (Staggered Glass Entry)
         =================================================================== */}
      <section className="relative z-10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem className="flex items-start gap-3.5">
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
            </StaggerItem>

            <StaggerItem className="flex items-start gap-3.5">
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
            </StaggerItem>

            <StaggerItem className="flex items-start gap-3.5">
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
            </StaggerItem>

            <StaggerItem className="flex items-start gap-3.5">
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
            </StaggerItem>
          </StaggerGrid>
        </div>
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-hairline to-transparent"
        />
      </section>

      {/* ===================================================================
          ABOUT / STORY SPLIT WITH LAYERED PARALLAX & IMAGE UN-ZOOM
         =================================================================== */}
      <section className="bg-gradient-to-b from-white via-white to-ivory-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <ParallaxPane offset={14} className="lg:col-span-5 space-y-5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-ivory-100">
                <Scissors className="h-5 w-5 text-gold-700" />
              </div>

              <h2 className="font-serif text-4xl font-semibold leading-tight text-navy-900 sm:text-5xl">
                <LineReveal>More Than a Visit.</LineReveal>
                <LineReveal delay={0.12} className="text-navy-700">
                  It’s Your Standard.
                </LineReveal>
              </h2>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: DURATION.sectionReveal, delay: 0.14, ease: EASE_GLASS }}
                className="text-base text-muted leading-relaxed"
              >
                Whether you are stepping in for a sharp fade and dye lining, signature Platinum braids, a custom frontal installation, or a Moroccan Hammam bath, Born Elite brings every specialist together under one roof.
              </motion.p>

              {/* Count-up verified scale bar (animates once when seen) */}
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-hairline/80">
                <div>
                  <p className="font-serif text-2xl font-bold text-navy-900">
                    <CountUpNumber value={146} />
                  </p>
                  <p className="text-[11px] font-medium text-muted">
                    Bookable Services
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-navy-900">
                    <CountUpNumber value={4} />
                  </p>
                  <p className="text-[11px] font-medium text-muted">
                    Unisex Categories
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold text-navy-900">
                    <CountUpNumber value={20} />
                  </p>
                  <p className="text-[11px] font-medium text-muted">
                    Salon Products
                  </p>
                </div>
              </div>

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
            </ParallaxPane>

            <div className="lg:col-span-7 space-y-5">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: DURATION.sectionReveal, ease: EASE_GLASS }}
                className="space-y-2"
              >
                <p className="text-sm font-semibold text-navy-900">
                  At Born Elite, Every Client Matters Equally
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  Female hair bookings let you share your exact hairstyle name, written notes, and inspiration photo directly to your stylist before arrival. Male grooming bookings keep your barber, blade hygiene, and schedule locked in without queue delays.
                </p>
              </motion.div>

              <ParallaxPane offset={-18}>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-hairline bg-navy-900">
                  <GlassImageScale className="h-full w-full">
                    <Image
                      src="/images/story-tools.jpg"
                      alt="Born Elite gold shears, comb, glass serum dropper, and folded cotton towel on dark navy wood and slate"
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                  </GlassImageScale>
                </div>
              </ParallaxPane>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          HORIZONTAL GLIDE 4-CATEGORY SHOWCASE (Hands control cleanly to vertical scroll)
         =================================================================== */}
      <section className="bg-gradient-to-b from-ivory-50/60 via-white to-ivory-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                Unisex From the First Screen
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-navy-900">
                <LineReveal>Choose Your Category</LineReveal>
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
        </div>

        <HorizontalGlideTrack className="mt-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <StaggerGrid className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
              {BOOKING_CATEGORIES.map((cat) => (
                <StaggerItem
                  key={cat.id}
                  className="min-w-[270px] sm:min-w-[300px] lg:min-w-0 snap-start"
                >
                  <Link
                    href={`/book?category=${cat.id}`}
                    className="group block h-full overflow-hidden rounded-2xl border border-hairline bg-white be-lift hover:border-gold-500"
                  >
                    <div className="relative aspect-[4/3] w-full bg-navy-900 overflow-hidden">
                      <GlassImageScale className="h-full w-full">
                        <Image
                          src={cat.image}
                          alt={`${cat.label} services at Born Elite Unisex Salon & Spa`}
                          fill
                          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </GlassImageScale>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-xl font-semibold text-navy-900">
                          {cat.label}
                        </h3>
                        <ArrowRight className="h-4 w-4 text-gold-700 transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                      <p className="mt-1.5 text-xs text-muted leading-relaxed">
                        {cat.tagline}
                      </p>
                      <p className="mt-3 text-[11px] font-semibold text-navy-800">
                        {cat.highlights}
                      </p>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </HorizontalGlideTrack>
      </section>

      {/* ===================================================================
          CLICKABLE SECTION 14 CATALOGUE (Smooth blended ivory surface)
         =================================================================== */}
      {children}

      {/* Soft Gradient Bridge from Ivory Catalogue into Deep Navy Membership Band */}
      <div
        aria-hidden="true"
        className="h-16 bg-gradient-to-b from-ivory-50 via-navy-900/20 to-navy-900"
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
              <LineReveal>Three Ways to Enjoy More Every Visit</LineReveal>
            </h2>
            <p className="mt-3 text-sm text-white/75 sm:text-base">
              Every card—Club ID, Walk-In Loyalty, and Gift Voucher—is issued with a unique scannable QR token and matching printed hard-copy format.
            </p>
          </div>

          <StaggerGrid className="mt-10 grid gap-6 lg:grid-cols-3">
            <StaggerItem className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6 be-lift hover:border-gold-500/60">
              <div>
                <Crown className="h-7 w-7 text-gold-400" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Born Elite Club
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Join {clubTiers.map((t) => t.name).join(" or ")} for single or family cover. Enjoy reduced member pricing per visit, dry or wet mani/pedi tiers, and optional personal clippers.
                </p>
                <p className="mt-4 text-xs text-gold-400 font-semibold">
                  From{" "}
                  <CountUpNumber
                    value={clubTiers[0]?.singlePriceNgn ?? 25000}
                    prefix="₦"
                  />{" "}
                  · Paystack Verified
                </p>
              </div>
              <Link
                href="/club"
                className="mt-6 inline-flex items-center justify-between rounded-full bg-gold-500 px-5 py-3 text-sm font-semibold text-navy-950 be-lift hover:bg-gold-400"
              >
                <span>Join via Paystack</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </StaggerItem>

            <StaggerItem className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6 be-lift hover:border-gold-500/60">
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
            </StaggerItem>

            <StaggerItem className="flex flex-col justify-between rounded-2xl border border-white/15 bg-navy-800/70 p-6 be-lift hover:border-gold-500/60">
              <div>
                <Gift className="h-7 w-7 text-gold-400" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">
                  Gift Cards (Digital &amp; Print)
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Buy a single-use Born Elite voucher for yourself or gift it to someone special. Valid for 90 days with unique QR verification at the till.
                </p>
                <p className="mt-4 text-xs text-gold-400 font-semibold">
                  Amount or service-based · <CountUpNumber value={90} />-day validity
                </p>
              </div>
              <Link
                href="/gift-cards"
                className="mt-6 inline-flex items-center justify-between rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white be-lift hover:border-gold-400"
              >
                <span>Buy or Gift a Voucher</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Soft Gradient Bridge from Deep Navy into Ivory Feedback Band */}
      <div
        aria-hidden="true"
        className="h-14 bg-gradient-to-b from-navy-900 via-navy-900/20 to-ivory-50"
      />

      {/* ===================================================================
          REAL PERMISSIONED TESTIMONIALS + CONTINUOUS BLEND TO FOOTER
         =================================================================== */}
      <section className="bg-ivory-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                Real Client Feedback (With Consent Only)
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                <LineReveal>How Was Your Visit?</LineReveal>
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
            <StaggerGrid className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.slice(0, 6).map((t) => (
                <StaggerItem
                  key={t.id}
                  className="rounded-2xl border border-hairline bg-white p-5 be-lift"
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
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="mt-6 rounded-2xl border border-hairline bg-white p-6 text-sm text-muted">
              No synthetic or placeholder testimonials are displayed here. Positive remarks submitted with explicit customer consent and approved by management appear automatically in this section.
            </div>
          )}
        </div>
      </section>

      <div
        aria-hidden="true"
        className="h-12 bg-gradient-to-b from-ivory-50 via-navy-950/25 to-navy-950"
      />
    </div>
  );
}
