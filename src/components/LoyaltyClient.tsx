"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  Loader2,
  Mail,
  MessageCircle,
  QrCode,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { StampMark } from "@/components/BrandMarks";
import { CelebrationCheck } from "@/components/motion/GlassPrimitives";
import { useHydratedReducedMotion } from "@/components/motion/useHydratedReducedMotion";
import { QrCodeDisplay } from "./QrCodeDisplay";
import {
  DURATION,
  EASE_CALM,
  EASE_GLASS,
  SHAKE_KEYFRAMES,
} from "@/lib/motion";
import type {
  LoyaltyAccountRecord,
  LoyaltyVoucher,
  ReferralRecord,
} from "@/lib/types";
import { buildWhatsAppUrl, cn, formatLagosDate } from "@/lib/utils";

type ScanStep = "scan" | "phone" | "newcomer" | "returning" | "done";

export function LoyaltyClient({
  electronicLoyaltyEnabled,
  defaultDate,
  initialQr,
  initialVerifiedToken,
  initialQrError,
}: {
  electronicLoyaltyEnabled: boolean;
  defaultDate: string;
  initialQr?: string;
  initialVerifiedToken?: string;
  initialQrError?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();
  const [activeTab, setActiveTab] = useState<"till_scan" | "referral">(
    "till_scan"
  );

  // In-House QR Check-In Flow
  const [step, setStep] = useState<ScanStep>(
    initialVerifiedToken ? "phone" : "scan"
  );
  const [scannerOpen, setScannerOpen] = useState(false);
  const [qrInput, setQrInput] = useState(initialQr ?? "");
  const [verifiedQr, setVerifiedQr] = useState(initialVerifiedToken ?? "");
  const [verifyingQr, setVerifyingQr] = useState(false);

  const [phone, setPhone] = useState("");
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [existingAccount, setExistingAccount] =
    useState<LoyaltyAccountRecord | null>(null);

  // Newcomer credentials
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [serviceName, setServiceName] = useState("Haircut / Salon Visit");
  const [submittingCheckIn, setSubmittingCheckIn] = useState(false);

  const [claimError, setClaimError] = useState(initialQrError ?? "");
  const [claimErrorSeq, setClaimErrorSeq] = useState(initialQrError ? 1 : 0);
  const [claimedResult, setClaimedResult] = useState<{
    account: LoyaltyAccountRecord;
    isFirstVisit: boolean;
    rewardUnlocked?: "half_price" | "free_service";
    voucher?: LoyaltyVoucher;
    emailSent?: boolean;
  } | null>(null);

  // Referral state
  const [referrerName, setReferrerName] = useState("");
  const [referrerPhone, setReferrerPhone] = useState("");
  const [referredName, setReferredName] = useState("");
  const [referredPhone, setReferredPhone] = useState("");
  const [firstVisitDate, setFirstVisitDate] = useState(defaultDate);
  const [evidenceNote, setEvidenceNote] = useState("");
  const [thirdPartyConsentConfirmed, setThirdPartyConsentConfirmed] =
    useState(false);
  const [submittingRef, setSubmittingRef] = useState(false);
  const [refError, setRefError] = useState("");
  const [refErrorSeq, setRefErrorSeq] = useState(0);
  const [createdRef, setCreatedRef] = useState<ReferralRecord | null>(null);

  const showScanError = (msg: string) => {
    setClaimError(msg);
    setClaimErrorSeq((s) => s + 1);
  };

  const verifyQrCode = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) {
      showScanError("Scan the Born Elite in-house QR code first.");
      return;
    }
    setClaimError("");
    setVerifyingQr(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_inhouse_qr", qrCode: code }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.token) {
        throw new Error(
          data.error ?? "Only the official Born Elite in-house QR is accepted."
        );
      }
      setVerifiedQr(data.token);
      setScannerOpen(false);
      setStep("phone");
    } catch (err) {
      showScanError(
        err instanceof Error ? err.message : "Invalid Born Elite QR code."
      );
    } finally {
      setVerifyingQr(false);
    }
  };

  // Camera scanner using html5-qrcode (strictly rejects external QR codes)
  useEffect(() => {
    if (!scannerOpen) return;
    let cancelled = false;
    let html5Scanner: { stop: () => Promise<void> } | null = null;

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (cancelled) return;
      const qr = new Html5Qrcode("be-customer-qr-reader");
      html5Scanner = qr;
      qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (decodedText) => {
          setQrInput(decodedText);
          setScannerOpen(false);
          qr.stop().catch(() => {});
          void verifyQrCode(decodedText);
        },
        () => {}
      ).catch(() => {
        showScanError("Camera unavailable. Allow camera access or paste the salon QR code.");
        setScannerOpen(false);
      });
    });

    return () => {
      cancelled = true;
      if (html5Scanner) {
        html5Scanner.stop().catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scannerOpen]);

  const handleCheckPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError("");
    setCheckingPhone(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check_phone", phone }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        isClubMember?: boolean;
        isNewcomer?: boolean;
        account?: LoyaltyAccountRecord | null;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Enter a valid Nigerian phone number.");
      }
      if (data.isClubMember) {
        throw new Error(
          "This phone is an active Club Member and already gets Club member rates."
        );
      }
      if (data.isNewcomer || !data.account) {
        setExistingAccount(null);
        setStep("newcomer");
      } else {
        setExistingAccount(data.account);
        setCustomerName(data.account.customerName);
        setStep("returning");
      }
    } catch (err) {
      showScanError(
        err instanceof Error ? err.message : "Could not look up phone number."
      );
    } finally {
      setCheckingPhone(false);
    }
  };

  const handleCompleteCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError("");
    setSubmittingCheckIn(true);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "checkin_inhouse_qr",
          qrCode: verifiedQr,
          phone,
          customerName,
          email: email.trim() || undefined,
          serviceName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        account?: LoyaltyAccountRecord;
        isFirstVisit?: boolean;
        rewardUnlocked?: "half_price" | "free_service";
        voucher?: LoyaltyVoucher;
        emailSent?: boolean;
      };
      if (!res.ok || !data.ok || !data.account) {
        throw new Error(data.error ?? "Check-in failed.");
      }
      setClaimedResult({
        account: data.account,
        isFirstVisit: Boolean(data.isFirstVisit),
        rewardUnlocked: data.rewardUnlocked,
        voucher: data.voucher,
        emailSent: Boolean(data.emailSent),
      });
      setStep("done");
    } catch (err) {
      showScanError(
        err instanceof Error ? err.message : "Unable to log your visit."
      );
    } finally {
      setSubmittingCheckIn(false);
    }
  };

  const resetScannerFlow = () => {
    setVerifiedQr("");
    setQrInput("");
    setExistingAccount(null);
    setClaimedResult(null);
    setClaimError("");
    setStep("scan");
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

  const activeAccount = claimedResult?.account ?? existingAccount;
  const filledStampsCount = activeAccount ? activeAccount.paidStampsInRound : 0;

  return (
    <div className="space-y-10">
      {/* Unified Round 1 + Round 2 Walk-In + 5-Friend Referral Rules */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-hairline bg-white p-6 be-lift">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold-700">
            Round 1 Walk-In
          </p>
          <h2 className="mt-1 font-serif text-xl font-extrabold text-navy-900">
            Visits 1 to 4 → 5th Visit 50% Off
          </h2>
          <p className="mt-2 text-sm font-medium text-muted">
            Scan after each paid visit. Visit 4 unlocks your 50% off voucher for visit 5.
          </p>
        </div>

        <div className="rounded-2xl border border-hairline bg-white p-6 be-lift">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold-700">
            Round 2 Walk-In
          </p>
          <h2 className="mt-1 font-serif text-xl font-extrabold text-navy-900">
            Next 4 Visits → 5th Visit Free
          </h2>
          <p className="mt-2 text-sm font-medium text-muted">
            Once Round 1 completes, 4 more paid visits unlock a free qualifying service.
          </p>
        </div>

        <div className="rounded-2xl border border-gold-500/45 bg-navy-900 p-6 text-white be-lift">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold-400">
            Referrals
          </p>
          <h2 className="mt-1 font-serif text-xl font-extrabold">
            Refer 5 Friends → Free Service
          </h2>
          <p className="mt-2 text-sm font-medium text-white/80">
            Log 5 new friends who visit and pay. Staff verify each referral to unlock your voucher.
          </p>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("till_scan")}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors",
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
          <span className="relative z-10">In-House QR Check-In</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("referral")}
          className={cn(
            "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors",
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
          <span className="relative z-10">Refer a Friend</span>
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
            {/* Left: In-House QR Scanner & Visit Capture */}
            <div className="lg:col-span-6 rounded-2xl border border-hairline bg-white p-6 space-y-5">
              {!electronicLoyaltyEnabled ? (
                <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
                  QR check-in is paused. Ask reception to stamp your card directly.
                </div>
              ) : step === "scan" ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-serif text-2xl font-extrabold text-navy-900">
                      Scan salon QR
                    </h3>
                    <p className="mt-1 text-sm font-medium text-muted">
                      Only the official QR kept inside Born Elite works here.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={verifyingQr}
                    onClick={() => setScannerOpen((v) => !v)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3.5 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
                  >
                    {verifyingQr ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5 text-gold-400" />
                    )}
                    {scannerOpen ? "Close camera" : "Open camera to scan QR"}
                  </button>

                  {scannerOpen && (
                    <div
                      id="be-customer-qr-reader"
                      className="rounded-[10px] overflow-hidden border border-hairline"
                    />
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void verifyQrCode(qrInput);
                    }}
                    className="pt-3 border-t border-hairline space-y-2"
                  >
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                      Or enter scanned salon code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        placeholder="BELQ-... or BELT-..."
                        className="flex-1 min-w-0 rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm font-mono uppercase"
                      />
                      <button
                        type="submit"
                        disabled={verifyingQr}
                        className="rounded-[10px] border border-navy-900 px-4 py-2.5 text-sm font-bold text-navy-900 hover:bg-ivory-50 disabled:opacity-50"
                      >
                        Verify
                      </button>
                    </div>
                  </form>
                </div>
              ) : step === "phone" ? (
                <form onSubmit={handleCheckPhone} className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Salon QR verified
                    </span>
                    <button
                      type="button"
                      onClick={resetScannerFlow}
                      className="text-xs font-bold text-muted hover:text-navy-900"
                    >
                      Scan again
                    </button>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl font-extrabold text-navy-900">
                      Enter your phone number
                    </h3>
                    <p className="mt-1 text-sm font-medium text-muted">
                      We check if this is your first visit or show your current stamp count.
                    </p>
                  </div>

                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0814 874 1382"
                    className="w-full rounded-[10px] border border-hairline px-4 py-3 text-base font-medium"
                  />

                  <button
                    type="submit"
                    disabled={checkingPhone}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
                  >
                    {checkingPhone && <Loader2 className="h-4 w-4 animate-spin" />}
                    {checkingPhone ? "Checking..." : "Check my visits"}
                  </button>
                </form>
              ) : step === "newcomer" ? (
                <form onSubmit={handleCompleteCheckIn} className="space-y-4">
                  <div className="rounded-[10px] bg-ivory-50 border border-gold-500/40 p-3.5">
                    <p className="text-sm font-extrabold text-navy-900">
                      First time here? Fill your details
                    </p>
                    <p className="text-xs font-medium text-muted mt-0.5">
                      This saves your profile in our system and records Visit #1.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-navy-900">
                      Full name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-navy-900">
                      Phone number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-navy-900">
                      Email (for reward vouchers)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-navy-900">
                      Service completed today
                    </label>
                    <input
                      type="text"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingCheckIn}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
                    >
                      {submittingCheckIn ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <StampMark className="h-4 w-4 text-gold-400" />
                      )}
                      Save &amp; Record Visit #1
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="rounded-full border border-hairline px-4 py-3 text-sm font-bold text-muted"
                    >
                      Back
                    </button>
                  </div>
                </form>
              ) : step === "returning" && existingAccount ? (
                <form onSubmit={handleCompleteCheckIn} className="space-y-4">
                  <div className="rounded-[10px] bg-navy-900 p-4 text-white space-y-1">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-gold-400">
                      Welcome back
                    </p>
                    <p className="font-serif text-xl font-extrabold">
                      {existingAccount.customerName}
                    </p>
                    <p className="text-sm font-medium text-white/85">
                      Round {existingAccount.round}:{" "}
                      <strong>{existingAccount.paidStampsInRound} of 4</strong>{" "}
                      stamps collected.{" "}
                      {existingAccount.halfPriceRewardReady
                        ? "Confirming now redeems your 50% off 5th visit!"
                        : existingAccount.freeServiceRewardReady
                        ? "Confirming now redeems your free 5th visit!"
                        : `Confirming logs stamp #${
                            existingAccount.paidStampsInRound + 1
                          }.`}
                    </p>
                  </div>

                  {!existingAccount.email && (
                    <div>
                      <label className="block text-sm font-bold text-navy-900">
                        Email (to receive voucher alerts)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-navy-900">
                      Service completed today
                    </label>
                    <input
                      type="text"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingCheckIn}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
                    >
                      {submittingCheckIn ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <StampMark className="h-4 w-4 text-gold-400" />
                      )}
                      Confirm &amp; Record Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="rounded-full border border-hairline px-4 py-3 text-sm font-bold text-muted"
                    >
                      Back
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CelebrationCheck />
                    <div>
                      <p className="font-serif text-xl font-extrabold text-navy-900">
                        {claimedResult?.isFirstVisit
                          ? "Visit #1 recorded"
                          : "Visit recorded"}
                      </p>
                      <p className="text-sm font-medium text-muted">
                        Round {claimedResult?.account.round} ·{" "}
                        {claimedResult?.account.paidStampsInRound} / 4 stamps
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetScannerFlow}
                    className="rounded-full border border-navy-900 px-5 py-2.5 text-sm font-bold text-navy-900 hover:bg-ivory-50"
                  >
                    Done / New scan
                  </button>
                </div>
              )}

              {claimError && (
                <motion.div
                  key={claimErrorSeq}
                  initial={prefersReduced ? false : { x: 0 }}
                  animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
                  transition={{ duration: 0.36 }}
                  role="alert"
                  className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-sm font-semibold text-red-700"
                >
                  {claimError}
                </motion.div>
              )}
            </div>

            {/* Right: Live Stamp Card & Generated 5th-Visit Reward Voucher */}
            <div className="lg:col-span-6 rounded-2xl border border-hairline bg-white p-6">
              {activeAccount ? (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                  className="space-y-4"
                >
                  {claimedResult?.voucher && (
                    <div className="rounded-2xl border-2 border-gold-500 bg-ivory-50 p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <CelebrationCheck className="scale-75" />
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-wider text-gold-700">
                            5th Visit Voucher Unlocked
                          </p>
                          <p className="text-base font-extrabold text-navy-900">
                            {claimedResult.voucher.label}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-[10px] bg-navy-900 px-4 py-3 text-center">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-white/70">
                          Single-use voucher code
                        </p>
                        <p className="font-mono text-xl font-extrabold text-gold-400 mt-0.5">
                          {claimedResult.voucher.code}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {claimedResult.emailSent && claimedResult.account.email ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-emerald-800">
                            <Mail className="h-3.5 w-3.5" />
                            Sent to {claimedResult.account.email}
                          </span>
                        ) : (
                          <span className="text-muted font-medium">
                            Show code at reception on your 5th visit.
                          </span>
                        )}

                        <a
                          href={buildWhatsAppUrl(
                            `Born Elite 5th Visit Voucher (${claimedResult.voucher.label}): ${claimedResult.voucher.code} for ${claimedResult.account.customerName} (${claimedResult.account.phoneE164}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-navy-800"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-gold-400" />
                          Save / Send on WhatsApp
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl bg-navy-900 p-5 text-white space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-gold-400 font-bold">
                          Round {activeAccount.round} · {activeAccount.cardNumber}
                        </p>
                        <p className="font-serif text-xl font-extrabold mt-1">
                          {activeAccount.customerName}
                        </p>
                        <p className="mt-1 text-sm font-medium text-white/80">
                          Stamps:{" "}
                          <strong className="text-gold-400">
                            {filledStampsCount} / 4
                          </strong>
                          {typeof activeAccount.totalVerifiedVisits === "number"
                            ? ` (${activeAccount.totalVerifiedVisits} total visits)`
                            : ""}
                        </p>
                      </div>
                      <QrCodeDisplay
                        value={activeAccount.qrToken}
                        size={88}
                        label="Loyalty card QR"
                      />
                    </div>

                    <div className="grid grid-cols-5 gap-2 pt-3 border-t border-white/15">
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
                              "flex h-12 flex-col items-center justify-center rounded-[10px] border text-xs font-extrabold",
                              earned
                                ? "border-gold-400 bg-gold-500 text-navy-950"
                                : "border-white/20 bg-white/5 text-white/55"
                            )}
                          >
                            {earned ? <Check className="h-4 w-4" /> : <span>#{slot}</span>}
                          </motion.div>
                        );
                      })}
                      <div
                        className={cn(
                          "flex h-12 flex-col items-center justify-center rounded-[10px] border text-[11px] font-extrabold text-center px-1",
                          activeAccount.halfPriceRewardReady ||
                            activeAccount.freeServiceRewardReady
                            ? "border-emerald-400 bg-emerald-600 text-white"
                            : "border-gold-500/40 bg-gold-500/10 text-gold-400"
                        )}
                      >
                        {activeAccount.round === 1 ? "50% OFF" : "FREE"}
                      </div>
                    </div>

                    {activeAccount.vouchers &&
                      activeAccount.vouchers.some((v) => v.status === "active") && (
                        <div className="pt-2 border-t border-white/15 space-y-1.5">
                          <p className="text-xs font-bold text-gold-400">
                            Active Vouchers
                          </p>
                          {activeAccount.vouchers
                            .filter((v) => v.status === "active")
                            .map((v) => (
                              <div
                                key={v.id}
                                className="flex items-center justify-between gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs"
                              >
                                <span className="font-mono font-bold text-white">
                                  {v.code}
                                </span>
                                <span className="text-white/75">
                                  Expires {formatLagosDate(v.expiresAt)}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col justify-center text-center py-8 space-y-3">
                  <QrCode className="mx-auto h-10 w-10 text-gold-700" />
                  <h3 className="font-serif text-xl font-extrabold text-navy-900">
                    In-House QR Loyalty
                  </h3>
                  <p className="text-sm font-medium text-muted max-w-sm mx-auto">
                    Scan the secluded QR inside Born Elite after paying. First-time visitors fill a short form once; returning clients see their stamp count right away.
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
              <h3 className="font-serif text-2xl font-extrabold text-navy-900">
                Log a friend referral
              </h3>
              <p className="text-sm font-medium text-muted">
                Every friend you bring counts once after their first paid visit.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={referrerName}
                    onChange={(e) => setReferrerName(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Your Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={referrerPhone}
                    onChange={(e) => setReferrerPhone(e.target.value)}
                    placeholder="0814 874 1382"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Friend&apos;s Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={referredName}
                    onChange={(e) => setReferredName(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Friend&apos;s Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={referredPhone}
                    onChange={(e) => setReferredPhone(e.target.value)}
                    placeholder="0803 000 0000"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    First Visit Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={firstVisitDate}
                    onChange={(e) => setFirstVisitDate(e.target.value)}
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-navy-900">
                    Receipt / Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="Service or receipt ref"
                    className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-base font-medium"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-sm font-medium text-muted cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={thirdPartyConsentConfirmed}
                  onChange={(e) =>
                    setThirdPartyConsentConfirmed(e.target.checked)
                  }
                  className="mt-1 accent-navy-900"
                />
                <span>
                  I confirm my friend agreed to share their name and phone for referral checks (NDPA 2023).
                </span>
              </label>

              {refError && (
                <motion.div
                  key={refErrorSeq}
                  initial={prefersReduced ? false : { x: 0 }}
                  animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
                  transition={{ duration: 0.36 }}
                  role="alert"
                  className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-sm font-semibold text-red-700"
                >
                  {refError}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={submittingRef}
                className="rounded-full bg-navy-900 px-6 py-3 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
              >
                {submittingRef ? "Saving..." : "Submit referral"}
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
                    <span className="text-emerald-700 font-bold text-base">
                      Referral saved ({createdRef.status})
                    </span>
                  </div>
                  <p className="text-sm font-medium text-muted">
                    <strong>{createdRef.referredName}</strong> (
                    {createdRef.referredPhoneE164}) is pending staff check. 5 verified referrals unlock a free qualifying service voucher.
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-2 text-sm font-medium text-muted">
                  <p className="font-extrabold text-navy-900">
                    How referrals work
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>Your friend must be a new paying client.</li>
                    <li>Self-referrals and duplicate claims are blocked.</li>
                    <li>After 5 verified referrals, your free voucher unlocks automatically.</li>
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
