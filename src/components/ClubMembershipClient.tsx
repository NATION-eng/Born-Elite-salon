"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  Loader2,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { QrCodeDisplay } from "./QrCodeDisplay";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "@/lib/config";
import type {
  CardRecord,
  ClubTierRecord,
  MembershipAccountRecord,
} from "@/lib/types";
import { cn, formatLagosDate, formatNaira } from "@/lib/utils";

interface ClubMembershipClientProps {
  tiers: ClubTierRecord[];
  personalClipperPriceNgn: number;
  cardDeliveryFeeNgn: number;
  maxFamilyMembers: number;
  verifyRef?: string;
}

export function ClubMembershipClient({
  tiers,
  personalClipperPriceNgn,
  cardDeliveryFeeNgn,
  maxFamilyMembers,
  verifyRef,
}: ClubMembershipClientProps) {
  const [selectedTierId, setSelectedTierId] = useState(tiers[0]?.id ?? "premium");
  const [membershipType, setMembershipType] = useState<"single" | "family">("single");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [familyMembers, setFamilyMembers] = useState<
    { fullName: string; phone: string; isMinor: boolean }[]
  >([{ fullName: "", phone: "", isMinor: false }]);
  const [personalClipper, setPersonalClipper] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Verification / Issued Digital Card state
  const [verifying, setVerifying] = useState(Boolean(verifyRef));
  const [verifyError, setVerifyError] = useState("");
  const [activatedMembership, setActivatedMembership] =
    useState<MembershipAccountRecord | null>(null);
  const [activatedCard, setActivatedCard] = useState<CardRecord | null>(null);

  useEffect(() => {
    if (!verifyRef) return;
    let active = true;
    const runVerify = async () => {
      setVerifying(true);
      setVerifyError("");
      try {
        const res = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: verifyRef }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          membership?: MembershipAccountRecord;
          card?: CardRecord;
        };
        if (!active) return;
        if (!res.ok || !data.ok || !data.membership || !data.card) {
          setVerifyError(
            data.error ?? "Payment is not verified yet. You may retry below."
          );
        } else {
          setActivatedMembership(data.membership);
          setActivatedCard(data.card);
        }
      } catch {
        if (active) setVerifyError("Unable to verify Paystack transaction.");
      } finally {
        if (active) setVerifying(false);
      }
    };
    runVerify();
    return () => {
      active = false;
    };
  }, [verifyRef]);

  const selectedTier = tiers.find((t) => t.id === selectedTierId) ?? tiers[0];
  const basePriceNgn =
    membershipType === "family"
      ? selectedTier.familyPriceNgn
      : selectedTier.singlePriceNgn;
  const clipperNgn = personalClipper ? personalClipperPriceNgn : 0;
  const deliveryNgn = deliveryMethod === "delivery" ? cardDeliveryFeeNgn : 0;
  const exactTotalNgn = basePriceNgn + clipperNgn + deliveryNgn;

  const addFamilyRow = () => {
    if (familyMembers.length >= maxFamilyMembers) return;
    setFamilyMembers((prev) => [
      ...prev,
      { fullName: "", phone: "", isMinor: false },
    ]);
  };

  const removeFamilyRow = (idx: number) => {
    setFamilyMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/club/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          tierId: selectedTier.id,
          membershipType,
          familyMembers: membershipType === "family" ? familyMembers : [],
          personalClipper,
          deliveryMethod,
          deliveryAddress,
          consentAccepted,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        authorizationUrl?: string;
      };
      if (!res.ok || !data.ok || !data.authorizationUrl) {
        throw new Error(data.error ?? "Unable to open Paystack checkout.");
      }

      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment setup failed.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Verification Status Banner / Issued Digital Club ID Card */}
      {verifying && (
        <div className="rounded-2xl border border-gold-500/40 bg-white p-6 flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
          <p className="text-sm font-semibold text-navy-900">
            Verifying Paystack payment on server...
          </p>
        </div>
      )}

      {verifyError && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex items-start gap-3 text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Membership Not Activated</p>
            <p className="mt-1">{verifyError}</p>
          </div>
        </div>
      )}

      {activatedMembership && activatedCard && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              Club Membership Active — Digital ID Issued
            </h2>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12 items-center">
            {/* Digital Navy/Gold/White ID Card */}
            <div className="lg:col-span-7 rounded-2xl bg-navy-900 p-6 text-white border border-gold-500/50 shadow-xl">
              <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                <BrandLogo variant="on-dark" size="md" showTagline />
                <span className="rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">
                  {activatedMembership.tierName} · {activatedMembership.membershipType}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 items-center">
                <div className="space-y-2.5 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Main Member
                    </p>
                    <p className="font-serif text-xl font-semibold text-white">
                      {activatedMembership.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Membership No.
                    </p>
                    <p className="font-mono font-bold text-gold-400">
                      {activatedMembership.membershipNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Valid Until
                    </p>
                    <p className="font-medium">
                      {activatedMembership.expiresAt
                        ? formatLagosDate(activatedMembership.expiresAt)
                        : "Active"}
                    </p>
                  </div>
                </div>

                <div className="flex sm:justify-end">
                  <QrCodeDisplay
                    value={activatedCard.qrToken}
                    size={120}
                    label="Club membership verification QR"
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between text-[11px] text-white/75">
                <span className="font-serif italic text-gold-400">
                  {BRAND.slogan}
                </span>
                <span>Printed ID Status: {activatedMembership.printFulfilmentStatus}</span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 text-sm text-muted">
              <div className="flex items-start gap-2.5">
                <Printer className="h-5 w-5 text-gold-700 shrink-0 mt-0.5" />
                <p>
                  Your hard-copy printed ID card has been flagged as{" "}
                  <strong className="text-navy-900">queued for production</strong>{" "}
                  ({activatedMembership.deliveryMethod === "delivery"
                    ? `Deliver to: ${activatedMembership.deliveryAddress}`
                    : "Pickup at Born Elite Salon"}).
                </p>
              </div>
              {activatedMembership.personalClipperIncluded && (
                <p>
                  <strong>Personal Clipper:</strong> Assigned to your membership ({activatedMembership.clipperStorageStatus}).
                </p>
              )}
              <div className="pt-2 flex flex-wrap gap-2">
                <Link
                  href="/book"
                  className="rounded-full bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  Book at Member Rate
                </Link>
                <Link
                  href="/account"
                  className="rounded-full border border-hairline px-5 py-2.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
                >
                  Open My Account Portal
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tier Comparison Cards (Premium vs Higher Tier) */}
      <div className="grid gap-6 md:grid-cols-2">
        {tiers.map((tier) => {
          const selected = tier.id === selectedTierId;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              className={cn(
                "rounded-2xl border p-6 text-left transition-all flex flex-col justify-between",
                selected
                  ? "border-gold-500 bg-navy-900 text-white shadow-lg"
                  : "border-hairline bg-white text-navy-900 hover:border-gold-500"
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-400">
                    <Crown className="h-4 w-4 text-gold-500" />
                    {tier.id === "higher" ? "Higher Tier (Name TBD)" : "Core Tier"}
                  </span>
                  {!tier.isPricingConfirmed && (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                        selected
                          ? "bg-white/15 text-white"
                          : "bg-ivory-100 text-muted"
                      )}
                    >
                      Provisional Gate 0 Rate
                    </span>
                  )}
                </div>

                <h2 className="mt-2 font-serif text-2xl font-semibold">
                  {tier.name}
                </h2>
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <div>
                    <p className={selected ? "text-white/65 text-xs" : "text-muted text-xs"}>
                      Single
                    </p>
                    <p className="font-bold text-lg text-gold-400">
                      {formatNaira(tier.singlePriceNgn)}
                    </p>
                  </div>
                  <div>
                    <p className={selected ? "text-white/65 text-xs" : "text-muted text-xs"}>
                      Family (up to {maxFamilyMembers})
                    </p>
                    <p className="font-bold text-lg text-gold-400">
                      {formatNaira(tier.familyPriceNgn)}
                    </p>
                  </div>
                  <div>
                    <p className={selected ? "text-white/65 text-xs" : "text-muted text-xs"}>
                      Member Visit Discount
                    </p>
                    <p className="font-bold text-lg">
                      {tier.memberDiscountPercent}% off
                    </p>
                  </div>
                </div>

                <ul
                  className={cn(
                    "mt-4 space-y-2 text-xs leading-relaxed border-t pt-4",
                    selected
                      ? "border-white/15 text-white/85"
                      : "border-hairline text-muted"
                  )}
                >
                  <li>
                    <strong>Haircut:</strong> {tier.haircutBenefit}
                  </li>
                  <li>
                    <strong>Pedicure &amp; Manicure:</strong> {tier.maniPediBenefit}
                  </li>
                  <li>
                    <strong>Female &amp; Spa Parity:</strong> {tier.femaleBenefitNote}
                  </li>
                  <li>
                    <strong>Note:</strong> Club members pay reduced visit rates (visits are not free).
                  </li>
                </ul>
              </div>
            </button>
          );
        })}
      </div>

      {/* Membership Paywall Form (PRD Section 4 + C-07) */}
      <form
        onSubmit={handlePaySubmit}
        className="grid gap-8 lg:grid-cols-12 rounded-2xl border border-hairline bg-white p-6 sm:p-8"
      >
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Membership Paywall Form
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
              Complete Details Before Paystack Checkout
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Main member full name"
                className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Phone / WhatsApp *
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Email Address (For Paystack Receipt &amp; Card Confirmation) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Single vs Family Switch */}
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-2">
              Membership Coverage
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(["single", "family"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setMembershipType(mode)}
                  className={cn(
                    "rounded-[10px] border px-4 py-3 text-sm font-semibold capitalize flex items-center justify-center gap-2",
                    membershipType === mode
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-hairline bg-ivory-50 text-navy-900"
                  )}
                >
                  <Users className="h-4 w-4 text-gold-500" />
                  {mode} Membership
                </button>
              ))}
            </div>
          </div>

          {membershipType === "family" && (
            <div className="rounded-[10px] border border-hairline bg-ivory-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-navy-900">
                  Covered Family Members (Up to {maxFamilyMembers})
                </p>
                {familyMembers.length < maxFamilyMembers && (
                  <button
                    type="button"
                    onClick={addFamilyRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:text-navy-900"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Member
                  </button>
                )}
              </div>

              {familyMembers.map((fm, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 sm:grid-cols-12 items-center bg-white p-2.5 rounded-[10px] border border-hairline"
                >
                  <input
                    type="text"
                    required
                    value={fm.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFamilyMembers((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, fullName: val } : row
                        )
                      );
                    }}
                    placeholder="Family member name"
                    className="sm:col-span-5 rounded-[8px] border border-hairline px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="tel"
                    value={fm.phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFamilyMembers((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, phone: val } : row
                        )
                      );
                    }}
                    placeholder="Phone (optional)"
                    className="sm:col-span-4 rounded-[8px] border border-hairline px-2.5 py-1.5 text-xs"
                  />
                  <label className="sm:col-span-2 flex items-center gap-1 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      checked={fm.isMinor}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFamilyMembers((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, isMinor: checked } : row
                          )
                        );
                      }}
                    />
                    Minor
                  </label>
                  {familyMembers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFamilyRow(idx)}
                      className="sm:col-span-1 text-red-600 hover:text-red-800 justify-self-end"
                      aria-label="Remove family member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Optional Personal Clipper */}
          <label className="flex items-start gap-3 rounded-[10px] border border-hairline bg-ivory-50 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={personalClipper}
              onChange={(e) => setPersonalClipper(e.target.checked)}
              className="mt-1 accent-navy-900"
            />
            <div className="text-xs">
              <p className="font-semibold text-navy-900">
                Add Personal Clipper (+{formatNaira(personalClipperPriceNgn)})
              </p>
              <p className="mt-0.5 text-muted">
                Procure your own dedicated personal clipper assigned to your membership record (shared salon clippers remain regularly sterilised).
              </p>
            </div>
          </label>

          {/* Delivery or Pickup for Printed ID Card (C-07) */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-navy-900">
              Printed Hard-Copy Club ID Card Receiving Option *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={cn(
                  "rounded-[10px] border px-3 py-2.5 text-xs font-semibold",
                  deliveryMethod === "pickup"
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-hairline bg-ivory-50 text-navy-900"
                )}
              >
                Pickup at Salon (Free)
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("delivery")}
                className={cn(
                  "rounded-[10px] border px-3 py-2.5 text-xs font-semibold",
                  deliveryMethod === "delivery"
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-hairline bg-ivory-50 text-navy-900"
                )}
              >
                Deliver ID Card (+{formatNaira(cardDeliveryFeeNgn)})
              </button>
            </div>

            {deliveryMethod === "delivery" && (
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Full street address, area & nearest landmark for ID delivery *"
                className="w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
              />
            )}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              required
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 accent-navy-900"
            />
            <span>
              I understand club membership activates only after verified Paystack confirmation and agree to the{" "}
              <Link href="/privacy" className="underline text-navy-900">
                NDPA 2023 Privacy Notice
              </Link>
              .
            </span>
          </label>
        </div>

        {/* Exact Amount Summary & Paystack Button */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-navy-900 p-6 text-white">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-widest">
              <ShieldCheck className="h-4 w-4" />
              Paystack Checkout Summary
            </div>

            <h3 className="font-serif text-2xl font-semibold">
              {selectedTier.name} —{" "}
              <span className="capitalize">{membershipType}</span>
            </h3>

            <div className="space-y-2.5 border-t border-b border-white/15 py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-white/75">
                  {selectedTier.name} ({membershipType})
                </span>
                <span className="font-semibold">{formatNaira(basePriceNgn)}</span>
              </div>
              {personalClipper && (
                <div className="flex justify-between">
                  <span className="text-white/75">Personal Clipper Add-On</span>
                  <span className="font-semibold">{formatNaira(clipperNgn)}</span>
                </div>
              )}
              {deliveryMethod === "delivery" && (
                <div className="flex justify-between">
                  <span className="text-white/75">Printed ID Card Delivery</span>
                  <span className="font-semibold">{formatNaira(deliveryNgn)}</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/80">Exact Total to Pay</span>
              <span className="font-serif text-3xl font-bold text-gold-400">
                {formatNaira(exactTotalNgn)}
              </span>
            </div>

            <p className="text-xs text-white/70 leading-relaxed">
              The amount charged on Paystack will match this exact Naira figure (verified server-side in kobo). If payment fails or is abandoned, membership is not activated and you can retry safely.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {error && (
              <div className="rounded-[10px] bg-red-950/70 border border-red-400/50 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 be-lift hover:bg-gold-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connecting to Paystack...
                </>
              ) : (
                `Pay ${formatNaira(exactTotalNgn)} with Paystack`
              )}
            </button>

            <p className="text-center text-[11px] text-white/60">
              Prefer paying in person? Visit reception for Staff In-Salon Enrolment (cash, POS, or transfer).
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
