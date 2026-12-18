"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useHydratedReducedMotion } from "./motion/useHydratedReducedMotion";
import {
  Check,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { CelebrationCheck } from "@/components/motion/GlassPrimitives";
import { QrCodeDisplay } from "./QrCodeDisplay";
import {
  DURATION,
  EASE_CALM,
  EASE_GLASS,
  SHAKE_KEYFRAMES,
} from "@/lib/motion";
import type { LoyaltyAccountRecord, ReferralRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LoyaltyClient({
  electronicLoyaltyEnabled,
}: {
  electronicLoyaltyEnabled: boolean;
}) {
  const prefersReduced = useHydratedReducedMotion();
  const [activeTab, setActiveTab] = useState<"till_scan" | "referral">(
    "till_scan"
  );

  // Till Token Claim state
  const [token, setToken] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimErrorSeq, setClaimErrorSeq] = useState(0);
  const [claimedResult, setClaimedResult] = useState<{
    account: LoyaltyAccountRecord;
    isFirstVisit: boolean;
    rewardUnlocked?: "half_price" | "free_service";
  } | null>(null);

  // Referral state
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [referredName, setReferredName] = useState("");
  const [referredPhone, setReferredPhone] = useState("");
  const [firstVisitDate, setFirstVisitDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [evidenceNote, setEvidenceNote] = useState("");
  const [thirdPartyConsentConfirmed, setThirdPartyConsentConfirmed] =
    useState(false);
  const [submittingRef, setSubmittingRef] = useState(false);
  const [refError, setRefError] = useState("");
  const [refErrorSeq, setRefErrorSeq] = useState(0);
  const [createdRef, setCreatedRef] = useState<ReferralRecord | null>(null);

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError("");
    setClaiming(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "claim_till_token",
          token,
          customerName,
          phone,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        account?: LoyaltyAccountRecord;
        isFirstVisit?: boolean;
        rewardUnlocked?: "half_price" | "free_service";
      };
      if (!res.ok || !data.ok || !data.account) {
        throw new Error(data.error ?? "Unable to claim stamp.");
      }
      setClaimedResult({
        account: data.account,
        isFirstVisit: Boolean(data.isFirstVisit),
        rewardUnlocked: data.rewardUnlocked,
      });
      setToken("");
    } catch (err) {
      setClaimError(
        err instanceof Error ? err.message : "Could not process till token."
      );
      setClaimErrorSeq((s) => s + 1);
    } finally {
      setClaiming(false);
    }
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefError("");
    setSubmittingRef(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_referral",
          referrerName,
          referrerPhone,
          referredName,
          referredPhone,
          firstVisitDate,
          evidenceNote,
          thirdPartyConsentConfirmed,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        referral?: ReferralRecord;
      };
      if (!res.ok || !data.ok || !data.referral) {
        throw new Error(data.error ?? "Could not record referral.");
      }
      setCreatedRef(data.referral);
      setReferredName("");
      setReferredPhone("");
      setEvidenceNote("");
    } catch (err) {
      setRefError(
        err instanceof Error ? err.message : "Referral submission failed."
      );
      setRefErrorSeq((s) => s + 1);
    } finally {
      setSubmittingRef(false);
    }
  };

  const filledStampsCount = claimedResult
    ? claimedResult.account.paidStampsInRound
    : 0;

  return (
    <div className="space-y-10">
      {/* Born Elite 2-Round Rules Card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-hairline bg-white p-6 be-lift">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
            Round 1 · Walk-In Only
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-navy-900">
            4 Visits → 5th Visit Half Price
          </h2>
          <p className="mt-2 text-xs text-muted leading-relaxed">
            Every qualifying paid walk-in visit—whether barbing, female braiding, hair, nails, lashes, or spa—earns 1 stamp. Your 5th visit is half price.
          </p>
        </div>

        <div className="rounded-2xl border border-hairline bg-white p-6 be-lift">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
            Round 2 · Walk-In Only
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-navy-900">
            Next 4 Visits → 5th Visit Free Service
          </h2>
          <p className="mt-2 text-xs text-muted leading-relaxed">
            Complete 4 more paid visits after Round 1 and your 5th visit of Round 2 earns a free qualifying service (not limited to haircuts).
          </p>
        </div>

        <div className="rounded-2xl border border-gold-500/45 bg-navy-900 p-6 text-white be-lift">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
            Referral Reward
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold">
            Refer 5 Friends → Free Service
          </h2>
          <p className="mt-2 text-xs text-white/75 leading-relaxed">
            Refer 5 verified new clients (tracked across 3 printed card referral clauses + full electronic ledger) for a free qualifying service upon staff approval.
          </p>
        </div>
      </div>

      {/* Mode Switch Tabs with smooth layoutId */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("till_scan")}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
            activeTab === "till_scan"
              ? "text-white"
              : "bg-white border border-hairline text-navy-900"
          )}
        >
          {activeTab === "till_scan" && (
            <motion.span
              layoutId="be-loyalty-tab"
              transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
              className="absolute inset-0 rounded-full bg-navy-900"
            />
          )}
          <QrCode className="relative z-10 h-4 w-4 text-gold-500" />
          <span className="relative z-10">
            Electronic Loyalty (Single-Use Till Code)
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("referral")}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
            activeTab === "referral"
              ? "text-white"
              : "bg-white border border-hairline text-navy-900"
          )}
        >
          {activeTab === "referral" && (
            <motion.span
              layoutId="be-loyalty-tab"
              transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
              className="absolute inset-0 rounded-full bg-navy-900"
            />
          )}
          <UserPlus className="relative z-10 h-4 w-4 text-gold-500" />
          <span className="relative z-10">
            Record a Friend Referral (5 → Free Service)
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "till_scan" ? (
          <motion.div
            key="till_scan_panel"
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: DURATION.portalStep, ease: EASE_CALM }}
            className="grid gap-8 lg:grid-cols-12"
          >
            <form
              onSubmit={handleClaimSubmit}
              className="lg:col-span-6 rounded-2xl border border-hairline bg-white p-6 space-y-4"
            >
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-5 w-5 text-gold-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-serif text-xl font-semibold text-navy-900">
                    Claim Walk-In Visit Stamp
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    {electronicLoyaltyEnabled
                      ? "Enter the single-use rotating till code (BELT-...) provided at reception after your paid visit. Static counter codes cannot be reused."
                      : "Electronic QR claiming is currently switched to staff-till verification only."}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Single-Use Till Code *
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="BELT-XXXXXXXXXX (issued by Front Desk after payment)"
                  className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Phone Number (Links Printed + Digital Card) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0814 874 1382"
                  className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                />
              </div>

              {claimError && (
                <motion.div
                  key={claimErrorSeq}
                  initial={prefersReduced ? false : { x: 0 }}
                  animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
                  transition={{ duration: 0.36 }}
                  className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-xs text-red-700"
                >
                  {claimError}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={claiming || !electronicLoyaltyEnabled}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
              >
                {claiming ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-gold-400" />
                )}
                Claim Verified Visit Stamp
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl border border-hairline bg-white p-6">
              {claimedResult ? (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                  className="space-y-4"
                >
                  {claimedResult.isFirstVisit && (
                    <div className="rounded-[10px] bg-gold-500/15 border border-gold-500/40 p-3 text-xs font-semibold text-navy-900">
                      Welcome to Born Elite Unisex Salon &amp; Spa! Congratulations on your first recorded visit — your digital loyalty card is active.
                    </div>
                  )}

                  {claimedResult.rewardUnlocked && (
                    <div className="rounded-[10px] bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800 flex items-center gap-3">
                      <CelebrationCheck className="scale-75" />
                      <span>
                        Reward Unlocked:{" "}
                        {claimedResult.rewardUnlocked === "half_price"
                          ? "Your next visit is Half Price (Round 1 Reward)!"
                          : "Your next visit qualifies for a Free Service (Round 2 Reward)!"}
                      </span>
                    </div>
                  )}

                  {/* Animated Interactive Stamp Slots */}
                  <div className="rounded-2xl bg-navy-900 p-5 text-white space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-gold-400 font-semibold">
                          Round {claimedResult.account.round} · Card{" "}
                          {claimedResult.account.cardNumber}
                        </p>
                        <p className="font-serif text-xl font-semibold mt-1">
                          {claimedResult.account.customerName}
                        </p>
                        <p className="mt-1 text-xs text-white/75">
                          Stamps in current round:{" "}
                          <strong className="text-gold-400">
                            {filledStampsCount} / 4
                          </strong>
                        </p>
                      </div>
                      <QrCodeDisplay
                        value={claimedResult.account.qrToken}
                        size={92}
                        label="Loyalty card QR"
                      />
                    </div>

                    <div className="grid grid-cols-5 gap-2 pt-2 border-t border-white/15">
                      {[1, 2, 3, 4].map((slot) => {
                        const earned = filledStampsCount >= slot;
                        return (
                          <motion.div
                            key={slot}
                            initial={
                              earned && !prefersReduced
                                ? { scale: 0.72, opacity: 0.6 }
                                : false
                            }
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              duration: 0.34,
                              delay: slot * 0.05,
                              ease: EASE_GLASS,
                            }}
                            className={cn(
                              "flex h-12 flex-col items-center justify-center rounded-[10px] border text-[11px] font-bold",
                              earned
                                ? "border-gold-400 bg-gold-500 text-navy-950"
                                : "border-white/20 bg-white/5 text-white/50"
                            )}
                          >
                            {earned ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <span>#{slot}</span>
                            )}
                          </motion.div>
                        );
                      })}
                      <div
                        className={cn(
                          "flex h-12 flex-col items-center justify-center rounded-[10px] border text-[10px] font-bold text-center px-1",
                          claimedResult.account.halfPriceRewardReady ||
                            claimedResult.account.freeServiceRewardReady
                            ? "border-emerald-400 bg-emerald-600 text-white"
                            : "border-gold-500/40 bg-gold-500/10 text-gold-400"
                        )}
                      >
                        {claimedResult.account.round === 1 ? "50% OFF" : "FREE"}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col justify-center text-center py-6 space-y-3">
                  <QrCode className="mx-auto h-10 w-10 text-gold-700" />
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Unified Printed + Electronic Ledger
                  </h3>
                  <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                    Your printed loyalty card and electronic QR record point to the exact same account in our database, preventing lost cards or double claims. Staff can generate a 5-minute single-use till token anytime in the{" "}
                    <strong className="text-navy-900">Admin Portal</strong>.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="referral_panel"
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: DURATION.portalStep, ease: EASE_CALM }}
            onSubmit={handleReferralSubmit}
            className="grid gap-6 lg:grid-cols-12 rounded-2xl border border-hairline bg-white p-6"
          >
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-serif text-xl font-semibold text-navy-900">
                Submit Friend / Family Referral Evidence
              </h3>
              <p className="text-xs text-muted">
                A referred friend counts once, must be a genuine new customer who completes a paid visit, cannot be yourself, and cannot be claimed by two referrers.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Your Name (Referrer) *
                  </label>
                  <input
                    type="text"
                    required
                    value={referrerName}
                    onChange={(e) => setReferrerName(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Your Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={referrerPhone}
                    onChange={(e) => setReferrerPhone(e.target.value)}
                    placeholder="0814 874 1382"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Referred Person&apos;s Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={referredName}
                    onChange={(e) => setReferredName(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Referred Person&apos;s Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={referredPhone}
                    onChange={(e) => setReferredPhone(e.target.value)}
                    placeholder="0803 000 0000"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Date of First Visit *
                  </label>
                  <input
                    type="date"
                    required
                    value={firstVisitDate}
                    onChange={(e) => setFirstVisitDate(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900">
                    Evidence / Visit Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="Service booked or receipt reference"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={thirdPartyConsentConfirmed}
                  onChange={(e) =>
                    setThirdPartyConsentConfirmed(e.target.checked)
                  }
                  className="mt-0.5 accent-navy-900"
                />
                <span>
                  I confirm my referred friend consented to sharing their name and phone for referral verification (never used for marketing without their consent — NDPA 2023).
                </span>
              </label>

              {refError && (
                <motion.div
                  key={refErrorSeq}
                  initial={prefersReduced ? false : { x: 0 }}
                  animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
                  transition={{ duration: 0.36 }}
                  className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-xs text-red-700"
                >
                  {refError}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={submittingRef}
                className="rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
              >
                {submittingRef
                  ? "Logging Referral..."
                  : "Log Referral for Verification"}
              </button>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-ivory-50 border border-hairline p-5 flex flex-col justify-center">
              {createdRef ? (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <CelebrationCheck className="scale-75" />
                    <span className="text-emerald-700 font-semibold text-sm">
                      Referral Logged ({createdRef.status})
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    <strong>{createdRef.referredName}</strong> (
                    {createdRef.referredPhoneE164}) has been recorded under your referrals. Once Front Desk / Admin verifies their completed paid visit, it counts toward your 5-referral free service reward.
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-2 text-xs text-muted">
                  <p className="font-semibold text-navy-900">
                    Anti-Abuse Controls Active
                  </p>
                  <ul className="list-disc pl-4 space-y-1.5">
                    <li>
                      Normalized E.164 phone checks prevent duplicate number variants.
                    </li>
                    <li>
                      Self-referrals and two-customer claims on one friend are automatically rejected.
                    </li>
                    <li>
                      Staff approval with reason is logged before any referral free service is redeemed.
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
