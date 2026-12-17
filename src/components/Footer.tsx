import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "@/lib/config";
import { buildWhatsAppUrl } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="on-dark" size="lg" showTagline />
            <p className="font-serif italic text-gold-400 text-base">
              {BRAND.slogan}
            </p>
            <p className="text-sm text-white/75 leading-relaxed">
              Equal grooming, hair, braiding, nails, lashes, and spa experiences for men, women, and kids. Book ahead online and step straight into your chair.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/book?category=male" className="hover:text-gold-400">
                  Male Grooming &amp; Barbing
                </Link>
              </li>
              <li>
                <Link href="/book?category=female" className="hover:text-gold-400">
                  Female Hair, Braids &amp; Nails
                </Link>
              </li>
              <li>
                <Link href="/book?category=kids" className="hover:text-gold-400">
                  Kids Cuts &amp; Braids
                </Link>
              </li>
              <li>
                <Link href="/book?category=spa" className="hover:text-gold-400">
                  Spa, Massage, Lashes &amp; Body
                </Link>
              </li>
              <li>
                <Link href="/club" className="hover:text-gold-400">
                  Club Membership
                </Link>
              </li>
              <li>
                <Link href="/loyalty" className="hover:text-gold-400">
                  Walk-In Loyalty &amp; Referrals
                </Link>
              </li>
              <li>
                <Link href="/gift-cards" className="hover:text-gold-400">
                  Gift Cards (Digital &amp; Printed)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Contact &amp; Hours
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li>
                <a
                  href={`tel:${BRAND.phoneE164}`}
                  className="inline-flex items-center gap-2 hover:text-gold-400"
                >
                  <Phone className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl("Hello Born Elite Unisex Salon & Spa!")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-400"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>WhatsApp {BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex items-center gap-2 hover:text-gold-400 break-all"
                >
                  <Mail className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>{BRAND.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2 text-white/70">
                <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>{BRAND.address}</span>
              </li>
              <li className="flex items-start gap-2 text-white/70">
                <Clock className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>
                  {BRAND.openingHours.map((o) => `${o.days}: ${o.hours}`).join(" · ")}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Connect &amp; Care
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium hover:border-gold-400 hover:text-gold-400"
              >
                Instagram
              </a>
              <a
                href={BRAND.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium hover:border-gold-400 hover:text-gold-400"
              >
                Facebook
              </a>
              <a
                href={BRAND.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium hover:border-gold-400 hover:text-gold-400"
              >
                YouTube
              </a>
              <a
                href={BRAND.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium hover:border-gold-400 hover:text-gold-400"
              >
                Twitter / X
              </a>
            </div>
            <ul className="mt-6 space-y-2 text-xs text-white/65">
              <li>
                <Link href="/feedback" className="hover:text-white">
                  Complaints &amp; Positive Feedback
                </Link>
              </li>
              <li>
                <Link href="/lookup" className="hover:text-white">
                  Check Single Booking Status
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white">
                  NDPA 2023 Privacy Notice &amp; Terms
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-gold-400">
                  Staff &amp; Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>{BRAND.socialHandle} · All prices in Nigerian Naira (₦ NGN)</p>
        </div>
      </div>
    </footer>
  );
}
