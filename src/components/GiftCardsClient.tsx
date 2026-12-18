"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useHydratedReducedMotion } from "./motion/useHydratedReducedMotion";
import {
  Gift,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { CelebrationCheck } from "@/components/motion/GlassPrimitives";
import type { CatalogueItem } from "@/lib/catalogue";
import { GATE0_DEFAULTS } from "@/lib/config";
import { DURATION, EASE_GLASS, SHAKE_KEYFRAMES } from "@/lib/motion";
import type { CardRecord } from "@/lib/types";
import { QrCodeDisplay } from "./QrCodeDisplay";
import { BrandLogo } from "./BrandLogo";
import { cn, formatLagosDate, formatNaira } from "@/lib/utils";

export function GiftCardsClient({
  services,
  verifyRef,
}: {
  services: CatalogueItem[];
  verifyRef?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();
  const [mode, setMode] = useState<"amount" | "service">("amount");
  const [amountNgn, setAmountNgn] = useState<number>(20000);
  const [serviceId, setServiceId] = useState<string>(services[0]?.id ?? "");
  const [useForSelf, setUseForSelf] = useState(false);

  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [holderName, setHolderName] = useState("");
  const [holderPhone, setHolderPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [verifying, setVerifying] = useState(Boolean(verifyRef));
  const [issuedCard, setIssuedCard] = useState<CardRecord | null>(null);
  const [verifyError, setVerifyError] = useState("");

  useEffect(() => {
    if (!verifyRef) return;
    let active = true;
    const verify = async () => {
      setVerifying(true);
      try {
        const res = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: verifyRef }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          card?: CardRecord;
        };
        if (!active) return;
        if (!res.ok || !data.ok || !data.card) {
          setVerifyError(data.error ?? "Gift card payment not verified.");
        } else {
          setIssuedCard(data.card);
        }
      } catch {
        if (active) setVerifyError("Unable to verify gift card payment.");
      } finally {
        if (active) setVerifying(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [verifyRef]);

  const selectedService = services.find((s) => s.id === serviceId);
  const finalNgn = mode === "service" && selectedService ? selectedService.priceNgn : amountNgn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountNgn: finalNgn,
          serviceId: mode === "service" ? serviceId : undefined,
          buyerName,
          buyerPhone,
          buyerEmail,
          holderName: useForSelf ? buyerName : holderName || buyerName,
          holderPhone: useForSelf ? buyerPhone : holderPhone || undefined,
          channel: "paystack",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        authorizationUrl?: string;
      };
      if (!res.ok || !data.ok || !data.authorizationUrl) {
        throw new Error(data.error ?? "Could not start gift card checkout.");
      }
      window.location.href = data.authorizationUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Purchase failed.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {verifying && (
        <div className="rounded-2xl border border-gold-500/40 bg-white p-6 flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-navy-900" />
          <p className="text-sm font-semibold text-navy-900">
            Activating digital gift voucher after Paystack verification...
          </p>
        </div>
      )}

      {verifyError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {verifyError}
        </div>
      )}

      {issuedCard && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
          className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <CelebrationCheck />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gold-700">
                Paystack Confirmed
              </p>
              <h2 className="font-serif text-2xl font-semibold text-navy-900">
                Gift Card Active &amp; Ready
              </h2>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-navy-900 be-card-shine p-6 text-white border border-gold-500/50 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-8 space-y-3">
              <BrandLogo variant="on-dark" size="sm" showTagline />
              <div>
                <p className="text-[11px] uppercase tracking-widest text-gold-400">
                  Single-Use Digital &amp; Printable Voucher
                </p>
                <p className="font-serif text-3xl font-bold text-white mt-1">
                  {formatNaira(issuedCard.valueNgn ?? 0)}
                </p>
                {issuedCard.serviceName && (
                  <p className="text-xs text-gold-400 mt-1">
                    Covers service: {issuedCard.serviceName}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/15">
                <div>
                  <span className="text-white/60 block">Holder</span>
                  <strong>{issuedCard.holderName}</strong>
                </div>
                <div>
                  <span className="text-white/60 block">Valid Until</span>
                  <strong>
                    {issuedCard.expiresAt
                      ? formatLagosDate(issuedCard.expiresAt)
                      : "90 Days"}
                  </strong>
                </div>
              </div>
              <p className="text-xs font-semibold text-white/80">
                Single-use signed code: <strong className="font-mono text-gold-400">{issuedCard.cardNumber}</strong> · Do not share publicly.
              </p>
            </div>

            <div className="md:col-span-4 flex md:justify-end">
              <QrCodeDisplay
                value={issuedCard.qrToken}
                size={120}
                label="Gift voucher QR"
              />
            </div>
          </div>
        </motion.div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-12 rounded-2xl border border-hairline bg-white p-6 sm:p-8"
      >
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Separate Gift Voucher Checkout (C-04)
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
              Buy for Yourself or Gift Someone Else
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("amount")}
              className={cn(
                "rounded-[10px] border px-4 py-2.5 text-xs font-semibold",
                mode === "amount"
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-hairline bg-ivory-50 text-navy-900"
              )}
            >
              Choose Amount (₦)
            </button>
            <button
              type="button"
              onClick={() => setMode("service")}
              className={cn(
                "rounded-[10px] border px-4 py-2.5 text-xs font-semibold",
                mode === "service"
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-hairline bg-ivory-50 text-navy-900"
              )}
            >
              Specific Salon Service
            </button>
          </div>

          {mode === "amount" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {GATE0_DEFAULTS.giftCardPresetsNgn.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountNgn(preset)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs font-bold",
                      amountNgn === preset
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-hairline bg-ivory-50 text-navy-900"
                    )}
                  >
                    {formatNaira(preset)}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Or Enter Custom Amount (Min ₦1,000)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={amountNgn}
                  onChange={(e) => setAmountNgn(Number(e.target.value))}
                  className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Select Gift Service
              </label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-sm"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatNaira(s.priceNgn)})
                  </option>
                ))}
              </select>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs font-medium text-navy-900 cursor-pointer">
            <input
              type="checkbox"
              checked={useForSelf}
              onChange={(e) => setUseForSelf(e.target.checked)}
              className="accent-navy-900"
            />
            I am buying this gift card for myself (not gifting to another person)
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Buyer Full Name *
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Buyer Phone *
              </label>
              <input
                type="tel"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="0814 874 1382"
                className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Buyer Email (Receipt &amp; Voucher Delivery) *
            </label>
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
            />
          </div>

          {!useForSelf && (
            <div className="grid gap-4 sm:grid-cols-2 rounded-[10px] bg-ivory-50 p-3.5 border border-hairline">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required={!useForSelf}
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  className="mt-1 w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Recipient Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={holderPhone}
                  onChange={(e) => setHolderPhone(e.target.value)}
                  className="mt-1 w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-navy-900 p-6 text-white flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-gold-400 text-xs font-semibold uppercase tracking-widest">
              <Gift className="h-4 w-4" />
              Voucher Summary
            </div>
            <p className="font-serif text-3xl font-bold text-gold-400">
              {formatNaira(finalNgn)}
            </p>
            <ul className="space-y-2 text-xs text-white/80">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0" />
                Single-use atomic redemption at salon till
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0" />
                Valid for 90 days (3 months) from activation
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0" />
                Ready digitally with QR &amp; matching printed format
              </li>
            </ul>
          </div>

          <div className="mt-6 space-y-3">
            {error && (
              <motion.div
                initial={prefersReduced ? false : { x: 0 }}
                animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
                transition={{ duration: 0.36 }}
                className="rounded-[10px] bg-red-950/70 border border-red-400/50 p-3 text-xs text-red-200"
              >
                {error}
              </motion.div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 hover:bg-gold-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Initializing Checkout...
                </>
              ) : (
                `Pay ${formatNaira(finalNgn)} & Issue Gift Card`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
