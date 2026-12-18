"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Gift,
  Loader2,
  LogOut,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { MemberCardMark, StampMark } from "@/components/BrandMarks";
import { QrCodeDisplay } from "@/components/QrCodeDisplay";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION, EASE_CALM, EASE_GLASS, SHAKE_KEYFRAMES } from "@/lib/motion";
import type {
  BookingRecord,
  CardRecord,
  FeedbackRecord,
  LoyaltyAccountRecord,
  MembershipAccountRecord,
  ReferralRecord,
} from "@/lib/types";
import { formatLagosDate, formatLagosDateTime, formatNaira } from "@/lib/utils";

interface CustomerPortalPayload {
  authenticated: boolean;
  email?: string;
  phoneE164?: string;
  bookings?: BookingRecord[];
  memberships?: MembershipAccountRecord[];
  cards?: CardRecord[];
  loyalty?: LoyaltyAccountRecord | null;
  referrals?: ReferralRecord[];
  feedback?: FeedbackRecord[];
}

export default function CustomerAccountPage() {
  const [loading, setLoading] = useState(true);
  const [portal, setPortal] = useState<CustomerPortalPayload | null>(null);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [hint, setHint] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/customer")
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as CustomerPortalPayload;
          setPortal(data);
        } else {
          setPortal({ authenticated: false });
        }
      })
      .catch(() => {
        if (active) setPortal({ authenticated: false });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "request_otp", email, phone }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        hint?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Unable to send verification code.");
      }
      setOtpSent(true);
      setHint(data.hint ?? "");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Failed to send code.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "verify_otp", email, phone, otpCode }),
      });
      const data = (await res.json()) as CustomerPortalPayload & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Verification failed.");
      }
      setPortal(data);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setSubmitting(false);
    }
  };

  const signOut = async () => {
    await fetch("/api/auth/customer", { method: "DELETE" });
    setPortal({ authenticated: false });
    setOtpSent(false);
    setOtpCode("");
  };

  if (loading) {
    return (
      <div className="bg-ivory-50 min-h-screen py-14 px-4">
        <div className="mx-auto max-w-6xl space-y-6" aria-busy="true">
          <div className="h-8 w-56 rounded-lg bg-navy-900/10 animate-pulse motion-reduce:animate-none" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-56 rounded-2xl border border-hairline bg-white animate-pulse motion-reduce:animate-none" />
            <div className="h-56 rounded-2xl border border-hairline bg-white animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    );
  }

  if (!portal?.authenticated) {
    return (
      <div className="bg-ivory-50 min-h-screen py-14 px-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
          className="mx-auto max-w-md rounded-2xl border border-hairline bg-white p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center gap-2 text-gold-700 text-xs font-extrabold uppercase tracking-widest">
            <ShieldCheck className="h-4 w-4" />
            Client Account
          </div>
          <h1 className="mt-2 font-serif text-3xl font-extrabold text-navy-900">
            Your cards &amp; bookings
          </h1>
          <p className="mt-2 text-sm font-medium text-muted leading-relaxed">
            For both <strong>Club members</strong> and <strong>Walk-in loyalty</strong> clients. Verify your email to view digital Club ID cards, loyalty stamps, reward vouchers, gift cards and bookings.
          </p>

          <AnimatePresence mode="wait">
            {!otpSent ? (
              <motion.form
                key="otp-request"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                onSubmit={requestOtp}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Phone number (links walk-in visits)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0814 874 1382"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
                {authError && (
                  <motion.p
                    key={authError}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, x: [...SHAKE_KEYFRAMES] }}
                    transition={{ duration: 0.36, ease: EASE_CALM }}
                    role="alert"
                    className="text-sm text-red-700 font-semibold"
                  >
                    {authError}
                  </motion.p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-base font-extrabold text-white hover:bg-navy-800 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting ? "Sending code..." : "Send email verification code"}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="otp-verify"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                onSubmit={verifyOtp}
                className="mt-6 space-y-4"
              >
                {hint && (
                  <div className="rounded-[10px] bg-ivory-50 border border-gold-500/40 p-3 text-sm font-medium text-navy-900">
                    {hint}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    6-digit verification code *
                  </label>
                  <input
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-mono tracking-widest"
                  />
                </div>
                {authError && (
                  <motion.p
                    key={authError}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, x: [...SHAKE_KEYFRAMES] }}
                    transition={{ duration: 0.36, ease: EASE_CALM }}
                    role="alert"
                    className="text-sm text-red-700 font-semibold"
                  >
                    {authError}
                  </motion.p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-base font-extrabold text-white hover:bg-navy-800 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {submitting ? "Verifying..." : "Verify & open account"}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-sm font-semibold text-muted hover:text-navy-900"
                >
                  Use another email
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  const activeClubCards =
    portal.cards?.filter((c) => c.cardType === "club_membership") ?? [];
  const giftCards = portal.cards?.filter((c) => c.cardType === "gift") ?? [];

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-gold-700">
              Verified Client Account
            </p>
            <h1 className="mt-1 font-serif text-3xl font-extrabold text-navy-900">
              {portal.email || portal.phoneE164}
            </h1>
            {portal.email && portal.phoneE164 && (
              <p className="text-sm font-semibold text-muted mt-0.5">
                {portal.phoneE164}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Digital Club Cards + Walk-in Loyalty */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-hairline bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-extrabold text-navy-900 inline-flex items-center gap-2">
                <MemberCardMark className="h-5 w-5 text-gold-700" />
                Club cards
              </h2>
              <Link href="/club" className="text-xs font-semibold text-gold-700 hover:underline">
                Join / Upgrade
              </Link>
            </div>

            {activeClubCards.length === 0 ? (
              <p className="text-xs text-muted">
                No club membership linked to this phone number yet.
              </p>
            ) : (
              activeClubCards.map((card) => (
                <div
                  key={card.id}
                  className="relative overflow-hidden rounded-2xl bg-navy-900 p-5 text-white flex flex-wrap items-center justify-between gap-4 border border-gold-500/35 be-card-shine be-lift"
                >
                  <div className="space-y-1 text-xs">
                    <span className="rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold uppercase text-navy-950">
                      {card.status} · {card.tierName}
                    </span>
                    <p className="font-serif text-lg font-semibold pt-1">
                      {card.ownerName}
                    </p>
                    <p className="font-mono text-gold-400">{card.cardNumber}</p>
                    {card.expiresAt && (
                      <p className="text-white/70">
                        Valid until {formatLagosDate(card.expiresAt)}
                      </p>
                    )}
                  </div>
                  <QrCodeDisplay value={card.qrToken} size={92} />
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-hairline bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-extrabold text-navy-900 inline-flex items-center gap-2">
                <StampMark className="h-5 w-5 text-gold-700" />
                Loyalty &amp; referrals
              </h2>
              <Link href="/loyalty" className="text-xs font-semibold text-gold-700 hover:underline">
                Claim Till Code
              </Link>
            </div>

            {portal.loyalty ? (
              <div className="rounded-2xl bg-ivory-50 border border-hairline p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-navy-900">
                    Round {portal.loyalty.round} · {portal.loyalty.paidStampsInRound} / 4 Stamps
                  </p>
                  <p className="font-mono text-muted">{portal.loyalty.cardNumber}</p>
                  {portal.loyalty.halfPriceRewardReady && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800 font-bold"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      <span>Half-Price Reward Ready!</span>
                    </motion.div>
                  )}
                  {portal.loyalty.freeServiceRewardReady && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800 font-bold"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                      <span>Free Service Reward Ready!</span>
                    </motion.div>
                  )}
                  <p className="text-muted">
                    Verified referrals logged:{" "}
                    <strong>
                      {portal.referrals?.filter((r) => r.status === "verified").length ?? 0} / 5
                    </strong>
                  </p>
                  {portal.loyalty.vouchers &&
                    portal.loyalty.vouchers.some((v) => v.status === "active") && (
                      <div className="pt-2 space-y-1">
                        <p className="font-bold text-navy-900">Active vouchers:</p>
                        {portal.loyalty.vouchers
                          .filter((v) => v.status === "active")
                          .map((v) => (
                            <div
                              key={v.id}
                              className="rounded-lg bg-navy-900 px-3 py-1.5 font-mono text-[11px] font-bold text-gold-400"
                            >
                              {v.code} · {v.label}
                            </div>
                          ))}
                      </div>
                    )}
                </div>
                <QrCodeDisplay value={portal.loyalty.qrToken} size={92} />
              </div>
            ) : (
              <p className="text-xs text-muted">
                No walk-in loyalty card linked yet. Scan the salon QR after your visit on{" "}
                <Link href="/loyalty" className="underline text-navy-900 font-bold">
                  Loyalty &amp; Referrals
                </Link>
                .
              </p>
            )}
          </div>
        </div>

        {/* Gift Cards, Bookings & Feedback Lists */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-hairline bg-white p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-navy-900 inline-flex items-center gap-2">
              <Gift className="h-4 w-4 text-gold-700" />
              Gift Cards ({giftCards.length})
            </h3>
            {giftCards.length === 0 ? (
              <p className="text-xs text-muted">No gift cards linked.</p>
            ) : (
              giftCards.map((g) => (
                <div key={g.id} className="rounded-[10px] border border-hairline p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{g.cardNumber}</span>
                    <span className="uppercase text-gold-700">{g.status}</span>
                  </div>
                  <p>{formatNaira(g.valueNgn ?? 0)} {g.serviceName ? `(${g.serviceName})` : ""}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-hairline bg-white p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-navy-900 inline-flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-gold-700" />
              Bookings ({portal.bookings?.length ?? 0})
            </h3>
            {(portal.bookings?.length ?? 0) === 0 ? (
              <p className="text-xs text-muted">No bookings under this phone.</p>
            ) : (
              portal.bookings?.map((b) => (
                <div key={b.id} className="rounded-[10px] border border-hairline p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{b.bookingRef}</span>
                    <span className="uppercase text-gold-700">{b.status}</span>
                  </div>
                  <p className="font-medium text-navy-900">{b.serviceNameSnapshot}</p>
                  <p className="text-muted">{formatLagosDateTime(b.scheduledStart)}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-hairline bg-white p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-navy-900 inline-flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-gold-700" />
              Complaints &amp; Remarks ({portal.feedback?.length ?? 0})
            </h3>
            {(portal.feedback?.length ?? 0) === 0 ? (
              <p className="text-xs text-muted">No submissions recorded.</p>
            ) : (
              portal.feedback?.map((f) => (
                <div key={f.id} className="rounded-[10px] border border-hairline p-3 text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{f.referenceCode}</span>
                    <span className="uppercase text-gold-700">{f.status}</span>
                  </div>
                  <p className="line-clamp-2 text-muted">{f.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
