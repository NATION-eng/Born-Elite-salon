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
            <p className="text-[15px] font-semibold text-white/80 leading-snug">
              Men, women and kids. Book ahead or walk in.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-400">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-[15px] font-semibold text-white/85">
              <li>
                <Link href="/book?category=male" className="hover:text-gold-400">
                  Male cuts &amp; grooming
                </Link>
              </li>
              <li>
                <Link href="/book?category=female" className="hover:text-gold-400">
                  Female hair &amp; braids
                </Link>
              </li>
              <li>
                <Link href="/book?category=kids" className="hover:text-gold-400">
                  Kids
                </Link>
              </li>
              <li>
                <Link href="/book?category=spa" className="hover:text-gold-400">
                  Spa, nails &amp; lashes
                </Link>
              </li>
              <li>
                <Link href="/club" className="hover:text-gold-400">
                  Club membership
                </Link>
              </li>
              <li>
                <Link href="/loyalty" className="hover:text-gold-400">
                  Loyalty &amp; referrals
                </Link>
              </li>
              <li>
                <Link href="/gift-cards" className="hover:text-gold-400">
                  Gift cards
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-400">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-[15px] font-semibold text-white/85">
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
                  href={buildWhatsAppUrl("Hello Born Elite!")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-gold-400"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>WhatsApp us</span>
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
              <li className="flex items-start gap-2 text-white/75 text-sm">
                <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>{BRAND.address}</span>
              </li>
              <li className="flex items-start gap-2 text-white/75 text-sm">
                <Clock className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>
                  {BRAND.openingHours.map((o) => `${o.days}: ${o.hours}`).join(" | ")}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold-400">
              Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-[15px] font-semibold text-white/85">
              <li>
                <Link href="/prices" className="hover:text-gold-400">
                  Prices &amp; menu
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-gold-400">
                  Leave feedback
                </Link>
              </li>
              <li>
                <Link href="/lookup" className="hover:text-gold-400">
                  Check booking
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-gold-400">
                  Privacy notice
                </Link>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-bold hover:border-gold-400 hover:text-gold-400"
              >
                Instagram
              </a>
              <a
                href={BRAND.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-bold hover:border-gold-400 hover:text-gold-400"
              >
                Facebook
              </a>
              <a
                href={BRAND.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-bold hover:border-gold-400 hover:text-gold-400"
              >
                YouTube
              </a>
              <a
                href={BRAND.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-bold hover:border-gold-400 hover:text-gold-400"
              >
                X
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 border-t border-white/10 pt-6 text-sm font-semibold text-white/65 sm:grid-cols-3 sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND.name}
          </p>
          <p className="sm:text-center">{BRAND.socialHandle} | Prices in Naira (₦)</p>
          <div className="sm:text-right">
            <Link
              href="/admin"
              className="inline-flex items-center rounded-[10px] border border-white/20 px-4 py-1.5 text-xs font-bold text-white/80 hover:border-gold-400 hover:text-gold-400 transition-colors"
            >
              Staff login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
