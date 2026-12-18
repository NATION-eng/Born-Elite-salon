"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useCart } from "./CartProvider";
import { BRAND } from "@/lib/config";
import { DURATION, EASE_CALM, EASE_GLASS } from "@/lib/motion";
import { buildWhatsAppUrl, cn, formatNaira } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#services", label: "Services" },
  { href: "/book", label: "Book" },
  { href: "/club", label: "Club" },
  { href: "/loyalty", label: "Loyalty & Referrals" },
  { href: "/gift-cards", label: "Gift Cards" },
  { href: "/feedback", label: "Feedback" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const {
    items,
    totalCount,
    totalNgn,
    isOpen,
    openDrawer,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
  } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        closeDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDrawer]);

  const whatsappBagUrl = buildWhatsAppUrl(
    `Hello Born Elite, I would like to reserve/order these items:\n${items
      .map(
        (e) =>
          `- ${e.quantity}x ${e.item.name} (${formatNaira(
            e.item.priceNgn * e.quantity
          )})`
      )
      .join("\n")}\nTotal: ${formatNaira(totalNgn)}`
  );

  return (
    <>
      <header
        className={cn(
          "z-40 w-full transition-all duration-300",
          isHome
            ? scrolled
              ? "fixed top-0 left-0 right-0 bg-navy-950/88 backdrop-blur-md border-b border-white/10 text-white shadow-sm"
              : "fixed top-0 left-0 right-0 bg-gradient-to-b from-navy-950/90 via-navy-950/50 to-transparent text-white"
            : "sticky top-0 bg-navy-900/95 backdrop-blur-md text-white border-b border-white/10"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0" aria-label="Born Elite Home">
            <BrandLogo variant="on-dark" size="md" showTagline />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-white/90"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href !== "/#services" && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-1 transition-colors hover:text-gold-400",
                    active ? "text-gold-400" : "text-white/90"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="be-nav-underline"
                      transition={{ duration: DURATION.portalStep, ease: EASE_CALM }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gold-400"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/account"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm be-lift hover:bg-white/20"
            >
              <User className="h-3.5 w-3.5 text-gold-400" />
              My Cards &amp; Bookings
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open bag (${totalCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm be-lift hover:bg-white/20"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-navy-950">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy-900 shadow-sm be-lift hover:bg-ivory-100"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Full Navigation & Quick Actions Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_CALM }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-navy-950/70 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Salon navigation drawer"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="flex h-full w-full max-w-md flex-col justify-between bg-navy-900 p-6 text-white shadow-2xl overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <BrandLogo variant="on-dark" size="md" showTagline />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 space-y-1">
                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                    Unisex Booking &amp; Services
                  </p>
                  <div className="grid grid-cols-2 gap-2 px-1 pb-4">
                    <Link
                      href="/book?category=male"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-[10px] border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium hover:border-gold-500/60"
                    >
                      Male Services
                    </Link>
                    <Link
                      href="/book?category=female"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-[10px] border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium hover:border-gold-500/60"
                    >
                      Female Services
                    </Link>
                    <Link
                      href="/book?category=kids"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-[10px] border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium hover:border-gold-500/60"
                    >
                      Kids Services
                    </Link>
                    <Link
                      href="/book?category=spa"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-[10px] border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium hover:border-gold-500/60"
                    >
                      Spa &amp; Body
                    </Link>
                  </div>

                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-[10px] px-3 py-2.5 text-base font-medium text-white/90 hover:bg-white/10"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 text-gold-400" />
                    </Link>
                  ))}
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-[10px] px-3 py-2.5 text-base font-medium text-white/90 hover:bg-white/10"
                  >
                    <span>My Digital Cards &amp; Bookings</span>
                    <User className="h-4 w-4 text-gold-400" />
                  </Link>
                  <Link
                    href="/lookup"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-[10px] px-3 py-2.5 text-base font-medium text-white/90 hover:bg-white/10"
                  >
                    <span>Single Booking Lookup</span>
                    <ArrowRight className="h-4 w-4 text-gold-400" />
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-[10px] border border-gold-500/35 bg-gold-500/10 px-3 py-2.5 text-base font-medium text-gold-400 mt-3 hover:bg-gold-500/20"
                  >
                    <span>Staff &amp; Admin Dashboard</span>
                    <ShieldCheck className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 space-y-3 text-sm">
                <p className="text-gold-400 font-serif italic">{BRAND.slogan}</p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${BRAND.phoneE164}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-medium hover:bg-white/20"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold-400" />
                    Call {BRAND.phoneDisplay}
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      "Hello Born Elite Salon, I have an enquiry."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3.5 py-2 text-xs font-semibold text-navy-950 hover:bg-gold-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shopping / Salon Products Bag Drawer (Sec 14.12) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_CALM }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 flex justify-end bg-navy-950/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Salon products bag"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 text-ink shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Salon Bag
                  </h2>
                  <p className="text-xs text-muted">
                    Section 14.12 items — reserve for your salon visit or pay in-salon.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close bag"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline hover:bg-ivory-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-hairline bg-ivory-50 p-6 text-center">
                    <ShoppingBag className="mx-auto h-7 w-7 text-gold-700" />
                    <p className="mt-2 text-sm font-medium text-navy-900">
                      Your salon bag is empty
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Add hair supplies, attachments, care products, or refreshments from our catalogue.
                    </p>
                  </div>
                ) : (
                  items.map(({ item, quantity }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-hairline p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-gold-700 font-medium">
                          {formatNaira(item.priceNgn)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, quantity - 1)}
                          className="h-7 w-7 rounded-full border border-hairline text-sm font-semibold hover:bg-ivory-100"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-sm font-medium">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, quantity + 1)}
                          className="h-7 w-7 rounded-full border border-hairline text-sm font-semibold hover:bg-ivory-100"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="ml-1 text-muted hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="border-t border-hairline pt-4 space-y-3">
                  <div className="flex items-center justify-between text-base font-semibold text-navy-900">
                    <span>Estimated Total</span>
                    <span>{formatNaira(totalNgn)}</span>
                  </div>
                  <p className="text-[11px] text-muted">
                    Product online vs in-salon checkout is finalized in Gate 0 (D-16). Reserve via WhatsApp or request at reception during your appointment.
                  </p>
                  <div className="flex flex-col gap-2">
                    <a
                      href={whatsappBagUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white be-lift hover:bg-navy-800"
                    >
                      <MessageCircle className="h-4 w-4 text-gold-400" />
                      Reserve Items via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-xs font-medium text-muted hover:text-navy-900 py-1"
                    >
                      Clear Bag
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
