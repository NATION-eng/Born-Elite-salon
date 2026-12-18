"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Phone } from "lucide-react";
import {
  CategoryMark,
  ClipperMark,
  MemberCardMark,
  StampMark,
} from "@/components/BrandMarks";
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
import { useHydratedReducedMotion } from "@/components/motion/useHydratedReducedMotion";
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
}

export function HomeShowcaseSections({
  spotlightProduct,
  clubTiers,
  testimonials,
}: HomeShowcaseSectionsProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useHydratedReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(heroScroll, [0, 1], ["0%", "12%"]);
  const bgScale = useTransform(heroScroll, [0, 1], [1.02, 1.09]);
  const copyY = useTransform(heroScroll, [0, 1], [0, 28]);
  const cardY = useTransform(heroScroll, [0, 1], [0, -24]);

  return (
    <div className="bg-white text-ink">
      {/* HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[680px] lg:min-h-[780px] flex items-end bg-navy-950 text-white overflow-hidden"
      >
        <motion.div
          style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/hero-salon.jpg"
            alt="Born Elite salon tools on dark stone"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>

        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/40"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6 lg:px-8 lg:pb-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <motion.div
              style={prefersReduced ? undefined : { y: copyY }}
              className="lg:col-span-7 space-y-6 will-change-transform"
            >
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_GLASS }}
                className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-gold-400"
              >
                {BRAND.name}
              </motion.p>

              <h1 className="font-serif text-5xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
                <LineReveal immediate delay={0.06}>
                  Cuts, Braids,
                </LineReveal>
                <LineReveal immediate delay={0.14}>
                  Nails &amp; Spa.
                </LineReveal>
              </h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: EASE_GLASS }}
                className="max-w-lg text-lg sm:text-xl font-semibold text-white/90 leading-snug"
              >
                Men, women and kids. Book a slot online and skip the queue.
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.32, ease: EASE_GLASS }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <MagneticButton>
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-extrabold text-navy-950 be-lift hover:bg-gold-400"
                  >
                    <span>Book now</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </MagneticButton>

                <Link
                  href="/prices"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 bg-navy-950/60 px-6 py-3.5 text-base font-bold text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  See prices
                </Link>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.4, ease: EASE_GLASS }}
                className="pt-2 flex flex-wrap items-center gap-2 text-sm font-bold"
              >
                {BOOKING_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/book?category=${cat.id}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-white backdrop-blur-xs be-lift hover:border-gold-400 hover:text-gold-400"
                  >
                    <CategoryMark category={cat.id} className="h-4 w-4 text-gold-400" />
                    <span>{cat.label}</span>
                  </Link>
                ))}
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.48, ease: EASE_GLASS }}
                className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 text-sm font-semibold text-white/85"
              >
                <a
                  href={`tel:${BRAND.phoneE164}`}
                  className="inline-flex items-center gap-2 hover:text-gold-400"
                >
                  <Phone className="h-4 w-4 text-gold-400" />
                  Call {BRAND.phoneDisplay}
                </a>
                <span>Walk-ins welcome</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: EASE_GLASS }}
              style={prefersReduced ? undefined : { y: cardY }}
              className="lg:col-span-5 flex lg:justify-end will-change-transform"
            >
              <SpotlightProductCard item={spotlightProduct} />
            </motion.div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-b from-transparent to-white"
        />
      </section>

      {/* DIRECT FACTS STRIP (open whitespace + hairlines, no card boxes) */}
      <section className="relative z-10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <StaggerGrid className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 border-b border-hairline pb-10">
            <StaggerItem>
              <h2 className="text-lg font-extrabold text-navy-900">Book a slot</h2>
              <p className="mt-1 text-[15px] font-medium text-muted">
                Pick a time. Get reminders.
              </p>
            </StaggerItem>
            <StaggerItem>
              <h2 className="text-lg font-extrabold text-navy-900">Clean tools</h2>
              <p className="mt-1 text-[15px] font-medium text-muted">
                Sterilised gear. Own clippers option.
              </p>
            </StaggerItem>
            <StaggerItem>
              <h2 className="text-lg font-extrabold text-navy-900">Pay your way</h2>
              <p className="mt-1 text-[15px] font-medium text-muted">
                Paystack, transfer, POS or cash.
              </p>
            </StaggerItem>
            <StaggerItem>
              <h2 className="text-lg font-extrabold text-navy-900">Talk to us</h2>
              <p className="mt-1 text-[15px] font-medium text-muted">
                <a
                  href={buildWhatsAppUrl("Hello Born Elite!")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-navy-900 underline decoration-gold-500 underline-offset-4 hover:text-gold-700"
                >
                  WhatsApp {BRAND.phoneDisplay}
                </a>
              </p>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* ABOUT SPLIT (clean whitespace, bold type, zero clichés) */}
      <section className="bg-gradient-to-b from-white to-ivory-50 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <ParallaxPane offset={14} className="lg:col-span-5 space-y-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-navy-900 text-gold-400">
                <ClipperMark className="h-5 w-5" />
              </div>

              <h2 className="font-serif text-4xl font-extrabold leading-[1.08] text-navy-900 sm:text-5xl">
                <LineReveal>One shop for</LineReveal>
                <LineReveal delay={0.1} className="text-navy-700">
                  everyone.
                </LineReveal>
              </h2>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: DURATION.sectionReveal, delay: 0.12, ease: EASE_GLASS }}
                className="text-lg font-medium text-muted leading-snug"
              >
                Haircuts, fades, braids, wigs, nails, lashes and spa treatments under one roof.
              </motion.p>

              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-hairline">
                <div>
                  <p className="font-serif text-3xl font-extrabold text-navy-900">
                    <CountUpNumber value={146} />
                  </p>
                  <p className="text-sm font-bold text-muted">Services</p>
                </div>
                <div>
                  <p className="font-serif text-3xl font-extrabold text-navy-900">
                    <CountUpNumber value={4} />
                  </p>
                  <p className="text-sm font-bold text-muted">Sections</p>
                </div>
                <div>
                  <p className="font-serif text-3xl font-extrabold text-navy-900">
                    <CountUpNumber value={20} />
                  </p>
                  <p className="text-sm font-bold text-muted">Products</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/book?category=female"
                  className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white be-lift hover:bg-navy-800"
                >
                  <span>Book female hair</span>
                  <ArrowRight className="h-4 w-4 text-gold-400" />
                </Link>
                <Link
                  href="/book?category=male"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-navy-900 px-6 py-3 text-sm font-bold text-navy-900 be-lift hover:bg-ivory-100"
                >
                  <span>Book a cut</span>
                </Link>
              </div>
            </ParallaxPane>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-base font-bold text-navy-900">
                Upload a photo of the hairstyle you want when you book.
              </p>

              <ParallaxPane offset={-16}>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-navy-900">
                  <GlassImageScale className="h-full w-full">
                    <Image
                      src="/images/story-tools.jpg"
                      alt="Scissors, comb and hair oil at Born Elite"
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

      {/* CATEGORY GLIDE (clean photo tiles with brand marks, zero fluff) */}
      <section className="bg-ivory-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-serif text-4xl font-extrabold text-navy-900">
              <LineReveal>Pick a section</LineReveal>
            </h2>
            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 text-base font-bold text-navy-900 hover:text-gold-700"
            >
              Book now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <HorizontalGlideTrack className="mt-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <StaggerGrid className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar lg:grid lg:grid-cols-4 lg:overflow-visible">
              {BOOKING_CATEGORIES.map((cat) => (
                <StaggerItem
                  key={cat.id}
                  className="min-w-[270px] sm:min-w-[300px] lg:min-w-0 snap-start"
                >
                  <Link
                    href={`/book?category=${cat.id}`}
                    className="group block h-full"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-navy-900 be-lift">
                      <GlassImageScale className="h-full w-full">
                        <Image
                          src={cat.image}
                          alt={`${cat.label} at Born Elite`}
                          fill
                          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </GlassImageScale>
                    </div>
                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <CategoryMark category={cat.id} className="h-5 w-5 text-gold-700" />
                        <h3 className="font-serif text-2xl font-extrabold text-navy-900">
                          {cat.label}
                        </h3>
                      </div>
                      <ArrowRight className="h-5 w-5 text-navy-900 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                    <p className="mt-1 text-[15px] font-semibold text-muted">
                      {cat.tagline}
                    </p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </HorizontalGlideTrack>
      </section>

      {/* DEDICATED PRICES & MENU LINK BAND (keeps home page short & calm) */}
      <section className="bg-ivory-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 border-y border-hairline py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-navy-900">
                Prices &amp; Menu
              </h2>
              <p className="mt-1.5 text-base font-medium text-muted">
                146 services and 20 salon products in Naira.
              </p>
            </div>
            <Link
              href="/prices"
              className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-7 py-3.5 text-base font-extrabold text-white be-lift hover:bg-navy-800 shrink-0"
            >
              <span>See all prices</span>
              <ArrowRight className="h-4 w-4 text-gold-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Soft blend into deep navy */}
      <div
        aria-hidden="true"
        className="h-14 bg-gradient-to-b from-ivory-50 via-navy-900/20 to-navy-900"
      />

      {/* CLUB, LOYALTY & GIFT CARDS — HAIRLINE LEDGER (NOT 3 IDENTICAL BOXED CARDS) */}
      <section className="bg-navy-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-4xl font-extrabold sm:text-5xl">
              <LineReveal>Save on every visit</LineReveal>
            </h2>
            <p className="mt-3 text-lg font-medium text-white/80">
              Digital QR and printed card for every plan.
            </p>
          </div>

          <div className="mt-12 divide-y divide-white/15 border-y border-white/15">
            <div className="grid gap-5 py-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-4 flex items-center gap-3">
                <MemberCardMark className="h-6 w-6 text-gold-400 shrink-0" />
                <h3 className="font-serif text-2xl sm:text-3xl font-extrabold">
                  Born Elite Club
                </h3>
              </div>
              <div className="md:col-span-5 text-base font-medium text-white/85">
                {clubTiers.map((t) => t.name).join(" or ")} plan. Single or family. From{" "}
                <strong className="text-gold-400">
                  <CountUpNumber
                    value={clubTiers[0]?.singlePriceNgn ?? 25000}
                    prefix="₦"
                  />
                </strong>
                .
              </div>
              <div className="md:col-span-3 md:flex md:justify-end">
                <Link
                  href="/club"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-extrabold text-navy-950 be-lift hover:bg-gold-400"
                >
                  <span>Join club</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-5 py-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-4 flex items-center gap-3">
                <StampMark className="h-6 w-6 text-gold-400 shrink-0" />
                <h3 className="font-serif text-2xl sm:text-3xl font-extrabold">
                  Walk-In Loyalty
                </h3>
              </div>
              <div className="md:col-span-5 text-base font-medium text-white/85">
                5th visit is half price. Or refer 5 friends for a free service.
              </div>
              <div className="md:col-span-3 md:flex md:justify-end">
                <Link
                  href="/loyalty"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/35 px-6 py-3 text-sm font-extrabold text-white be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  <span>View loyalty</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-5 py-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-4 flex items-center gap-3">
                <MemberCardMark className="h-6 w-6 text-gold-400 shrink-0" />
                <h3 className="font-serif text-2xl sm:text-3xl font-extrabold">
                  Gift Cards
                </h3>
              </div>
              <div className="md:col-span-5 text-base font-medium text-white/85">
                Buy by amount or service. Valid for{" "}
                <CountUpNumber value={90} /> days.
              </div>
              <div className="md:col-span-3 md:flex md:justify-end">
                <Link
                  href="/gift-cards"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/35 px-6 py-3 text-sm font-extrabold text-white be-lift hover:border-gold-400 hover:text-gold-400"
                >
                  <span>Buy gift card</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="h-12 bg-gradient-to-b from-navy-900 via-navy-900/20 to-ivory-50"
      />

      {/* REAL FEEDBACK ONLY (open whitespace, zero placeholder cards) */}
      <section className="bg-ivory-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-hairline pb-8">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-navy-900">
                <LineReveal>Your feedback</LineReveal>
              </h2>
              <p className="mt-2 text-base font-medium text-muted">
                Tell us what went well or report a problem.
              </p>
            </div>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white be-lift hover:bg-navy-800 shrink-0"
            >
              <span>Leave feedback</span>
              <ArrowRight className="h-4 w-4 text-gold-400" />
            </Link>
          </div>

          {testimonials.length > 0 && (
            <StaggerGrid className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 6).map((t) => (
                <StaggerItem
                  key={t.id}
                  className="border-l-2 border-gold-500 pl-5 space-y-2"
                >
                  <p className="text-sm font-extrabold text-gold-700">
                    {t.rating} / 5
                  </p>
                  <p className="text-base font-semibold text-navy-900 leading-snug">
                    &ldquo;{t.message}&rdquo;
                  </p>
                  <p className="text-sm font-bold text-muted">
                    {t.customerName}
                    {t.serviceName ? `, ${t.serviceName}` : ""}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGrid>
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
