"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  BarChart3,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";
import { MemberCardMark } from "./BrandMarks";
import { BrandLogo } from "./BrandLogo";
import { QrCodeDisplay } from "./QrCodeDisplay";
import type { CatalogueItem } from "@/lib/catalogue";
import {
  INITIAL_STAFF,
  type AuditLogRecord,
  type BookingRecord,
  type CardRecord,
  type ClubTierRecord,
  type DynamicTillToken,
  type FeedbackRecord,
  type LoyaltyAccountRecord,
  type MembershipAccountRecord,
  type PaymentRecord,
  type ReferralRecord,
  type StaffProfile,
} from "@/lib/types";
import {
  buildCustomerWhatsAppUrl,
  cn,
  formatLagosDate,
  formatLagosDateTime,
  formatNaira,
} from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { AdminSkeleton } from "./AdminSkeleton";
import { CountUpNumber } from "./motion/GlassPrimitives";
import { DURATION, EASE_CALM, EASE_GLASS, SHAKE_KEYFRAMES } from "@/lib/motion";

type AdminBooking = BookingRecord & { hairstyleSignedUrl?: string | null };

interface DashboardPayload {
  ok: boolean;
  viewer: StaffProfile;
  backend: {
    mode: "supabase_live" | "local_dev_store";
    supabaseUrlConfigured: boolean;
    supabaseKeysConfigured: boolean;
  };
  staff: StaffProfile[];
  catalogue: CatalogueItem[];
  clubTiers: ClubTierRecord[];
  settings: {
    address: string;
    electronicLoyaltyEnabled: boolean;
    onlineNonClubEarnsLoyalty: boolean;
    personalClipperPriceNgn: number;
    cardDeliveryFeeNgn: number;
    maxFamilyMembers: number;
    productOrdersInApp: boolean;
    complaintFirstResponseSlaHours: number;
    complaintEscalationHours: number;
  };
  inHouseQrToken?: string;
  bookings: AdminBooking[];
  memberships: MembershipAccountRecord[];
  cards: CardRecord[];
  payments: PaymentRecord[];
  loyaltyAccounts: LoyaltyAccountRecord[];
  tillTokens: DynamicTillToken[];
  referrals: ReferralRecord[];
  feedback: FeedbackRecord[];
  auditLogs: AuditLogRecord[];
  reports: {
    totalBookings: number;
    activeClubMembers: number;
    pendingReferrals: number;
    clubRevenueNgn: number;
    giftRevenueNgn: number;
    memberVisitRevenueNgn: number;
    walkInVisitRevenueNgn: number;
    giftCardsSold: number;
    giftCardsRedeemed: number;
    giftCardsExpired: number;
    loyaltyHalfPriceRewardsGiven: number;
    loyaltyFreeRewardsGiven: number;
    renewalsDueCount: number;
  } | null;
}

type TabKey =
  | "bookings"
  | "till_qr"
  | "club"
  | "referrals_gifts"
  | "feedback"
  | "reports"
  | "cms";

export function AdminDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [fetchedAtMs, setFetchedAtMs] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<TabKey>("bookings");

  // Auth login state (encrypted password only)
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // Lightbox for full-size female hairstyle photo
  const [lightboxBooking, setLightboxBooking] = useState<AdminBooking | null>(null);

  // Till QR lookup & actions
  const [tillQuery, setTillQuery] = useState("");
  const [tillResult, setTillResult] = useState<{
    scannedCard: CardRecord | null;
    deactivatedAlert: boolean;
    memberships: MembershipAccountRecord[];
    loyalty: LoyaltyAccountRecord[];
    giftCards: CardRecord[];
    bookings: BookingRecord[];
  } | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [giftRedeemCode, setGiftRedeemCode] = useState("");
  const [giftRedeemMsg, setGiftRedeemMsg] = useState("");
  const [voucherRedeemCode, setVoucherRedeemCode] = useState("");
  const [voucherRedeemMsg, setVoucherRedeemMsg] = useState("");
  const siteOrigin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => ""
  );
  const [tillServiceName, setTillServiceName] = useState("Basic Cut (simple trim/haircut)");
  const [issuedTillToken, setIssuedTillToken] = useState<DynamicTillToken | null>(null);

  // Staff Stamp / Reversal
  const [stampPhone, setStampPhone] = useState("");
  const [stampName, setStampName] = useState("");
  const [stampService, setStampService] = useState("Basic Cut (simple trim/haircut)");
  const [reverseReason, setReverseReason] = useState("");
  const [stampStatusMsg, setStampStatusMsg] = useState("");

  // In-salon club join
  const [enrolName, setEnrolName] = useState("");
  const [enrolPhone, setEnrolPhone] = useState("");
  const [enrolEmail, setEnrolEmail] = useState("");
  const [enrolTierId, setEnrolTierId] = useState("premium");
  const [enrolType, setEnrolType] = useState<"single" | "family">("single");
  const [enrolChannel, setEnrolChannel] = useState<"cash" | "pos" | "bank_transfer">("pos");
  const [enrolProofRef, setEnrolProofRef] = useState("");
  const [enrolMsg, setEnrolMsg] = useState("");

  // CMS edit state
  const [cmsSearch, setCmsSearch] = useState("");
  const [editingItem, setEditingItem] = useState<CatalogueItem | null>(null);
  const [cmsMsg, setCmsMsg] = useState("");

  // Action feedback toast
  const [toast, setToast] = useState("");
  const [toastVariant, setToastVariant] = useState<"success" | "error">("success");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [detailBooking, setDetailBooking] = useState<AdminBooking | null>(null);
  const [detailMember, setDetailMember] = useState<MembershipAccountRecord | null>(null);
  const [threadFeedback, setThreadFeedback] = useState<FeedbackRecord | null>(null);
  const [threadNoteText, setThreadNoteText] = useState("");
  const [threadNoteInternal, setThreadNoteInternal] = useState(false);
  const [referralReviewing, setReferralReviewing] = useState<{
    id: string;
    decision: "verified" | "rejected";
    reason: string;
  } | null>(null);

  const showToast = (msg: string, variant: "success" | "error" = "success") => {
    setToastVariant(variant);
    setToast(msg);
  };

  const flashHighlight = (id: string) => {
    setHighlightedId(id);
    window.setTimeout(() => {
      setHighlightedId((curr) => (curr === id ? null : curr));
    }, 1600);
  };

  const triggerErrorShake = (id: string) => {
    setShakeId(id);
    window.setTimeout(() => {
      setShakeId((curr) => (curr === id ? null : curr));
    }, 520);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (lightboxBooking) {
        setLightboxBooking(null);
      } else if (threadFeedback) {
        setThreadFeedback(null);
      } else if (detailMember) {
        setDetailMember(null);
      } else if (detailBooking) {
        setDetailBooking(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxBooking, threadFeedback, detailMember, detailBooking]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.ok) {
        const json = (await res.json()) as DashboardPayload;
        setData(json);
        setFetchedAtMs(Date.now());
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard")
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const json = (await res.json()) as DashboardPayload;
          setData(json);
          setFetchedAtMs(Date.now());
        } else {
          setData(null);
        }
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Optional camera QR scanner using html5-qrcode
  useEffect(() => {
    if (!scannerOpen) return;
    let html5Scanner: { stop: () => Promise<void>; clear: () => void } | null = null;
    let cancelled = false;

    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (cancelled) return;
      const qr = new Html5Qrcode("be-till-qr-reader");
      html5Scanner = qr;
      qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          setTillQuery(decodedText);
          setScannerOpen(false);
          qr.stop().catch(() => {});
        },
        () => {}
      ).catch(() => {
        setToast("Camera unavailable. Use manual QR code or phone search below.");
        setScannerOpen(false);
      });
    });

    return () => {
      cancelled = true;
      if (html5Scanner) {
        html5Scanner.stop().catch(() => {});
      }
    };
  }, [scannerOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/auth/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Sign-in failed.");
      }
      await fetchDashboard();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login error.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/staff", { method: "DELETE" });
    setData(null);
  };

  const handleBookingStatus = async (
    bookingId: string,
    status: BookingRecord["status"]
  ) => {
    const prevData = data;
    const prevDetail = detailBooking;
    const opKey = `booking:${bookingId}:${status}`;
    setBusyKey(opKey);

    if (data) {
      setData({
        ...data,
        bookings: data.bookings.map((b) =>
          b.id === bookingId ? { ...b, status } : b
        ),
      });
    }
    if (detailBooking?.id === bookingId) {
      setDetailBooking({ ...detailBooking, status });
    }
    flashHighlight(bookingId);

    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "booking_status", bookingId, status }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Could not update booking status.");
      }
      showToast(`Booking status updated to ${status}.`);
      fetchDashboard();
    } catch (err) {
      if (prevData) setData(prevData);
      if (prevDetail) setDetailBooking(prevDetail);
      triggerErrorShake(bookingId);
      showToast(
        err instanceof Error
          ? `${err.message} Changes rolled back.`
          : "Update failed, rolled back.",
        "error"
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleTillLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tillQuery.trim()) return;
    setBusyKey("till_lookup");
    try {
      const res = await fetch(
        `/api/admin/dashboard?lookup=${encodeURIComponent(tillQuery)}`
      );
      const json = await res.json();
      if (res.ok) {
        setTillResult(json);
      } else {
        showToast(json.error ?? "Lookup failed.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleIssueTillToken = async () => {
    setBusyKey("issue_till_token");
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "issue_till_token",
          serviceName: tillServiceName,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        tillToken?: DynamicTillToken;
        error?: string;
      };
      if (res.ok && json.tillToken) {
        setIssuedTillToken(json.tillToken);
        showToast(
          `Single-use token ${json.tillToken.token} generated (5 min TTL).`
        );
      } else {
        showToast(json.error ?? "Could not issue token.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleStaffStamp = async (action: "staff_stamp" | "staff_reverse") => {
    setStampStatusMsg("");
    setBusyKey(action);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          phone: stampPhone,
          customerName: stampName,
          serviceName: stampService,
          reason: reverseReason,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        account?: LoyaltyAccountRecord;
      };
      if (!res.ok || !json.ok || !json.account) {
        setStampStatusMsg(json.error ?? "Failed.");
        showToast(json.error ?? "Loyalty update failed.", "error");
      } else {
        setStampStatusMsg(
          `Updated ${json.account.customerName}: Round ${json.account.round}, ${json.account.paidStampsInRound}/4 stamps.`
        );
        showToast(`Loyalty stamp logged for ${json.account.customerName}.`);
        fetchDashboard();
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleGiftRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setGiftRedeemMsg("");
    setBusyKey("gift_redeem");
    try {
      const res = await fetch("/api/gift-cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrOrCode: giftRedeemCode }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        card?: CardRecord;
      };
      if (res.ok && json.ok && json.card) {
        setGiftRedeemMsg(
          `Redeemed ${json.card.cardNumber} (${formatNaira(json.card.valueNgn ?? 0)}).`
        );
        setGiftRedeemCode("");
        showToast(`Gift card ${json.card.cardNumber} redeemed.`);
        fetchDashboard();
      } else {
        setGiftRedeemMsg(json.error ?? "Redemption rejected.");
        showToast(json.error ?? "Redemption rejected.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleVoucherRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherRedeemMsg("");
    setBusyKey("voucher_redeem");
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "redeem_voucher",
          voucherCode: voucherRedeemCode,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        voucher?: { code: string; label: string };
      };
      if (res.ok && json.ok && json.voucher) {
        setVoucherRedeemMsg(`Redeemed ${json.voucher.code} (${json.voucher.label}).`);
        setVoucherRedeemCode("");
        showToast(`Loyalty voucher ${json.voucher.code} redeemed.`);
        fetchDashboard();
      } else {
        setVoucherRedeemMsg(json.error ?? "Voucher rejected.");
        showToast(json.error ?? "Voucher rejected.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleRotateInHouseQr = async () => {
    setBusyKey("rotate_inhouse_qr");
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rotate_inhouse_qr" }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        showToast("Rotated secluded in-house QR. Print the updated code.");
        fetchDashboard();
      } else {
        showToast(json.error ?? "Could not rotate QR.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleInSalonEnrol = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrolMsg("");
    const res = await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "in_salon_enrol",
        fullName: enrolName,
        phone: enrolPhone,
        email: enrolEmail,
        tierId: enrolTierId,
        membershipType: enrolType,
        channel: enrolChannel,
        proofRef: enrolProofRef,
        deliveryMethod: "pickup",
      }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      membership?: MembershipAccountRecord;
    };
    if (res.ok && json.ok && json.membership) {
      setEnrolMsg(
        `Enrolled ${json.membership.fullName} (${json.membership.membershipNumber}). Digital ID active and printed card queued.`
      );
      setEnrolName("");
      setEnrolPhone("");
      setEnrolEmail("");
      setEnrolProofRef("");
      fetchDashboard();
    } else {
      setEnrolMsg(json.error ?? "In-salon enrolment failed.");
    }
  };

  const handleReplaceLostCard = async (cardId: string, membershipId?: string) => {
    const opKey = `replace_card:${cardId}`;
    setBusyKey(opKey);
    try {
      const res = await fetch("/api/admin/dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "replace_lost_card",
          cardId,
          reason: "Card reported lost and replaced by admin",
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok) {
        if (membershipId) flashHighlight(membershipId);
        showToast("Old card deactivated & new replacement QR issued.");
        fetchDashboard();
      } else {
        if (membershipId) triggerErrorShake(membershipId);
        showToast(json.error ?? "Could not replace card.", "error");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const handleReviewReferral = async (
    referralId: string,
    decision: "verified" | "rejected",
    reasonInput: string
  ) => {
    const reason = reasonInput.trim();
    if (!reason) {
      triggerErrorShake(referralId);
      showToast("Enter a staff verification reason before submitting.", "error");
      return;
    }

    const prevData = data;
    setBusyKey(`referral:${referralId}:${decision}`);
    if (data) {
      setData({
        ...data,
        referrals: data.referrals.map((r) =>
          r.id === referralId
            ? { ...r, status: decision, reviewReason: reason }
            : r
        ),
      });
    }
    flashHighlight(referralId);

    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "review_referral",
          referralId,
          decision,
          reason,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Could not review referral.");
      }
      setReferralReviewing(null);
      showToast(`Referral marked ${decision} (reason logged).`);
      fetchDashboard();
    } catch (err) {
      if (prevData) setData(prevData);
      triggerErrorShake(referralId);
      showToast(
        err instanceof Error
          ? `${err.message} Rolled back.`
          : "Referral update failed, rolled back.",
        "error"
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleFeedbackAction = async (payload: {
    feedbackId: string;
    status?: FeedbackRecord["status"];
    assignedStaffId?: string;
    noteBody?: string;
    isInternalNote?: boolean;
    testimonialPublished?: boolean;
  }) => {
    const prevData = data;
    const prevThread = threadFeedback;
    const opKey = `feedback:${payload.feedbackId}`;
    setBusyKey(opKey);

    const assignedStaffName = payload.assignedStaffId
      ? INITIAL_STAFF.find((s) => s.id === payload.assignedStaffId)?.name
      : undefined;

    const patchFeedback = (f: FeedbackRecord): FeedbackRecord =>
      f.id !== payload.feedbackId
        ? f
        : {
            ...f,
            status: payload.status ?? f.status,
            assignedStaffId: payload.assignedStaffId ?? f.assignedStaffId,
            assignedStaffName: assignedStaffName ?? f.assignedStaffName,
            testimonialPublished:
              payload.testimonialPublished ?? f.testimonialPublished,
          };

    if (data) {
      setData({
        ...data,
        feedback: data.feedback.map(patchFeedback),
      });
    }
    if (threadFeedback?.id === payload.feedbackId) {
      setThreadFeedback(patchFeedback(threadFeedback));
    }
    flashHighlight(payload.feedbackId);

    try {
      const res = await fetch("/api/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        feedback?: FeedbackRecord;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Action blocked by RBAC policy.");
      }
      if (json.feedback && threadFeedback?.id === payload.feedbackId) {
        setThreadFeedback(json.feedback);
      }
      if (payload.noteBody) {
        setThreadNoteText("");
      }
      showToast("Feedback record updated.");
      fetchDashboard();
    } catch (err) {
      if (prevData) setData(prevData);
      if (prevThread) setThreadFeedback(prevThread);
      triggerErrorShake(payload.feedbackId);
      showToast(
        err instanceof Error
          ? `${err.message} Reverted.`
          : "Feedback update blocked, reverted.",
        "error"
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveCatalogueEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_catalogue_item",
        id: editingItem.id,
        name: editingItem.name,
        priceNgn: editingItem.priceNgn,
        durationMinutes: editingItem.durationMinutes,
        description: editingItem.description,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok) {
      setCmsMsg(`Saved "${editingItem.name}" (${formatNaira(editingItem.priceNgn)}).`);
      setEditingItem(null);
      fetchDashboard();
    } else {
      setCmsMsg(json.error ?? "Failed to save.");
    }
  };

  if (loading) {
    return <AdminSkeleton />;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-ivory-50 py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-sm rounded-2xl border border-hairline bg-white p-7 shadow-sm space-y-5">
          <div className="flex justify-center">
            <BrandLogo variant="on-light" size="md" />
          </div>
          <h1 className="text-center font-serif text-2xl font-extrabold text-navy-900">
            Staff sign in
          </h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-bold text-navy-900"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-[10px] border border-hairline bg-white px-4 py-3 text-base font-medium focus:border-gold-500 focus:outline-none"
              />
            </div>

            {loginError && (
              <motion.div
                key={loginError}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: [...SHAKE_KEYFRAMES] }}
                transition={{ duration: 0.36, ease: EASE_CALM }}
                role="alert"
                className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-sm font-semibold text-red-700"
              >
                {loginError}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-base font-extrabold text-white be-lift hover:bg-navy-800 disabled:opacity-50"
            >
              {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              {signingIn ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const viewer = data.viewer;
  const isOwner = viewer.role === "owner_admin";
  const isDeskOrOwner =
    viewer.role === "owner_admin" || viewer.role === "front_desk";

  const availableTabs: { id: TabKey; label: string }[] = [
    { id: "bookings", label: `Bookings (${data.bookings.length})` },
    ...(isDeskOrOwner
      ? [
          { id: "till_qr" as TabKey, label: "Till QR & Stamps" },
          { id: "club" as TabKey, label: `Club (${data.memberships.length})` },
          {
            id: "referrals_gifts" as TabKey,
            label: `Referrals & Gifts (${data.referrals.length})`,
          },
          {
            id: "feedback" as TabKey,
            label: `Feedback Inbox (${data.feedback.length})`,
          },
          { id: "reports" as TabKey, label: "Reports & Payments" },
        ]
      : []),
    ...(isOwner ? [{ id: "cms" as TabKey, label: "No-Dev CMS & Settings" }] : []),
  ];

  return (
    <div className="min-h-screen bg-ivory-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar + Database Mode Banner */}
        <div className="flex flex-col gap-4 rounded-2xl bg-navy-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <BrandLogo variant="on-dark" size="sm" className="shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-gold-500 px-2.5 py-0.5 font-bold text-navy-950 uppercase">
                {viewer.roleLabel}
              </span>
              <span className="rounded-full border border-white/25 px-2.5 py-0.5 text-white/85">
                DB:{" "}
                {data.backend.mode === "supabase_live"
                  ? "Live Supabase PostgreSQL"
                  : "Local Dev Store (Paste NEXT_PUBLIC_SUPABASE_URL in .env.local to go live)"}
              </span>
            </div>
            <h1 className="mt-2 font-serif text-2xl font-semibold">
              {viewer.name}
            </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchDashboard}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            {isOwner && (
              <a
                href="/api/admin/dashboard?export=csv"
                className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-gold-400"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </a>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Role / Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {availableTabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                  isActive
                    ? "text-white"
                    : "bg-white border border-hairline text-navy-900 hover:border-gold-500"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="be-admin-tab"
                    transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
                    className="absolute inset-0 rounded-full bg-navy-900 shadow-xs"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
          className="space-y-6"
        >

        {/* =================================================================
            TAB 1: BOOKINGS & FEMALE HAIRSTYLE PHOTO VIEW (SEC 3)
           ================================================================= */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {data.bookings.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-white p-10 text-center text-sm text-muted">
                No bookings recorded yet. Create a test booking on <code className="bg-ivory-100 px-1 rounded">/book</code> to see hairstyle names, descriptions, and full-size signed photo lightbox here.
              </div>
            ) : (
              <div className="grid gap-4">
                {data.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-hairline bg-white p-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-navy-900">
                          {b.bookingRef}
                        </span>
                        <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                          {b.status}
                        </span>
                        <span className="rounded-full bg-ivory-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-navy-800">
                          {b.category}
                        </span>
                        {b.hairstylePhotoPath && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            <ImageIcon className="h-3 w-3" />
                            Photo Attached
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-lg font-semibold text-navy-900">
                        {b.serviceNameSnapshot}
                      </h3>

                      <div className="grid gap-x-6 gap-y-1 text-xs text-muted sm:grid-cols-2 lg:grid-cols-3">
                        <p>
                          <strong className="text-navy-900">Client:</strong>{" "}
                          {b.customerName} ({b.customerPhoneE164})
                        </p>
                        <p>
                          <strong className="text-navy-900">Time:</strong>{" "}
                          {formatLagosDateTime(b.scheduledStart)}
                        </p>
                        <p>
                          <strong className="text-navy-900">Price:</strong>{" "}
                          {formatNaira(b.priceChargedNgn, b.isFromPriceSnapshot)} (
                          {b.priceCategory.replaceAll("_", " ")})
                        </p>
                      </div>

                      {(b.hairstyleName || b.hairstyleDescription || b.hairstyleSignedUrl) && (
                        <div className="mt-3 rounded-[10px] border border-gold-500/40 bg-ivory-50 p-3.5 flex flex-col sm:flex-row gap-4 sm:items-center">
                          {b.hairstyleSignedUrl && (
                            <button
                              type="button"
                              onClick={() => setLightboxBooking(b)}
                              className="relative group shrink-0 text-left"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={b.hairstyleSignedUrl}
                                alt={`Hairstyle request for ${b.customerName}`}
                                className="h-24 w-24 rounded-[10px] object-cover border border-hairline"
                              />
                              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700">
                                <ExternalLink className="h-3 w-3" /> Open Full Size
                              </span>
                            </button>
                          )}
                          <div className="text-xs space-y-1">
                            <p className="font-semibold text-navy-900">
                              Requested Hairstyle: {b.hairstyleName || "Not named"}
                            </p>
                            {b.hairstyleDescription && (
                              <p className="text-muted leading-relaxed">
                                {b.hairstyleDescription}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 shrink-0 items-center">
                      <button
                        type="button"
                        onClick={() => setDetailBooking(b)}
                        className={cn(
                          "rounded-full border border-navy-900/20 bg-ivory-50 px-3 py-1.5 text-[11px] font-semibold text-navy-900 hover:border-gold-500 transition-colors",
                          highlightedId === b.id && "be-row-highlight"
                        )}
                      >
                        Details
                      </button>
                      {(["arrived", "completed", "cancelled", "no_show"] as const).map(
                        (nextStatus) => {
                          const isOpBusy =
                            busyKey === `booking:${b.id}:${nextStatus}`;
                          return (
                            <button
                              key={nextStatus}
                              type="button"
                              onClick={() => handleBookingStatus(b.id, nextStatus)}
                              disabled={b.status === nextStatus || isOpBusy}
                              className="inline-flex items-center gap-1 rounded-full border border-hairline px-3 py-1.5 text-[11px] font-semibold capitalize hover:border-navy-900 disabled:opacity-40 transition-colors"
                            >
                              {isOpBusy && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              {nextStatus.replace("_", " ")}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TAB 2: TILL QR SCANNER, SINGLE-USE LOYALTY TOKENS & GIFT REDEEM
           ================================================================= */}
        {activeTab === "till_qr" && isDeskOrOwner && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Till Lookup & Camera Scanner */}
            <div className="lg:col-span-6 space-y-6">
              <div className="rounded-2xl border border-hairline bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Scan QR or Search Customer at Till
                  </h2>
                  <button
                    type="button"
                    onClick={() => setScannerOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Camera className="h-3.5 w-3.5 text-gold-400" />
                    {scannerOpen ? "Stop Camera" : "Scan QR"}
                  </button>
                </div>

                {scannerOpen && (
                  <div
                    id="be-till-qr-reader"
                    className="rounded-[10px] overflow-hidden border border-hairline"
                  />
                )}

                <form onSubmit={handleTillLookup} className="flex gap-2">
                  <input
                    type="text"
                    value={tillQuery}
                    onChange={(e) => setTillQuery(e.target.value)}
                    placeholder="QR token (BEC/BEL/BEG), name, or phone..."
                    className="flex-1 min-w-0 rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === "till_lookup"}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-navy-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {busyKey === "till_lookup" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    Find
                  </button>
                </form>

                {tillResult && (
                  <div className="space-y-3 pt-2 border-t border-hairline text-xs">
                    {tillResult.deactivatedAlert && (
                      <div className="rounded-[10px] bg-red-600 p-3 text-white font-bold flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5 shrink-0" />
                        DEACTIVATED OR REPLACED CARD. DO NOT HONOUR.
                      </div>
                    )}
                    <p>
                      Matched: <strong>{tillResult.memberships.length}</strong> club accounts ·{" "}
                      <strong>{tillResult.loyalty.length}</strong> loyalty records ·{" "}
                      <strong>{tillResult.giftCards.length}</strong> gift cards ·{" "}
                      <strong>{tillResult.bookings.length}</strong> bookings
                    </p>
                  </div>
                )}
              </div>

              {/* Atomic Single-Use Gift Card Redemption */}
              <form
                onSubmit={handleGiftRedeem}
                className="rounded-2xl border border-hairline bg-white p-6 space-y-3"
              >
                <h3 className="font-serif text-lg font-semibold text-navy-900">
                  Redeem Gift Card (Atomic Single-Use)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={giftRedeemCode}
                    onChange={(e) => setGiftRedeemCode(e.target.value)}
                    placeholder="BE-GFT-... or BEG-... QR token"
                    className="flex-1 min-w-0 rounded-[10px] border border-hairline px-3.5 py-2 text-sm font-mono uppercase"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === "gift_redeem"}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-gold-400 disabled:opacity-50"
                  >
                    {busyKey === "gift_redeem" && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Redeem
                  </button>
                </div>
                {giftRedeemMsg && (
                  <p className="text-xs font-semibold text-navy-900">
                    {giftRedeemMsg}
                  </p>
                )}
              </form>

              {/* Redeem Signed Loyalty Reward Voucher */}
              <form
                onSubmit={handleVoucherRedeem}
                className="rounded-2xl border border-hairline bg-white p-6 space-y-3"
              >
                <h3 className="font-serif text-lg font-semibold text-navy-900">
                  Redeem Loyalty Reward Voucher
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={voucherRedeemCode}
                    onChange={(e) => setVoucherRedeemCode(e.target.value)}
                    placeholder="BEVH-..., BEVF-..., or BERF-..."
                    className="flex-1 min-w-0 rounded-[10px] border border-hairline px-3.5 py-2 text-sm font-mono uppercase"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === "voucher_redeem"}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50"
                  >
                    {busyKey === "voucher_redeem" && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Redeem
                  </button>
                </div>
                {voucherRedeemMsg && (
                  <p className="text-xs font-semibold text-navy-900">
                    {voucherRedeemMsg}
                  </p>
                )}
              </form>
            </div>

            {/* Right: Secluded In-House Salon Check-In QR + Dynamic Till Token + Direct Stamp */}
            <div className="lg:col-span-6 space-y-6">
              {data.inHouseQrToken && (
                <div className="rounded-2xl border border-gold-500/45 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-gold-700">
                        In-House Check-In QR (Keep Secluded Behind Desk)
                      </p>
                      <h3 className="mt-1 font-serif text-lg font-semibold text-navy-900">
                        Official Salon Loyalty QR
                      </h3>
                    </div>
                    {isOwner && (
                      <button
                        type="button"
                        disabled={busyKey === "rotate_inhouse_qr"}
                        onClick={handleRotateInHouseQr}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:border-gold-500 disabled:opacity-50"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Rotate QR
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-[10px] bg-ivory-50 border border-hairline p-4">
                    <QrCodeDisplay
                      value={
                        siteOrigin
                          ? `${siteOrigin}/loyalty?qr=${data.inHouseQrToken}`
                          : data.inHouseQrToken
                      }
                      size={124}
                    />
                    <div className="space-y-1.5 text-xs min-w-0">
                      <p className="font-mono font-bold text-navy-900 break-all">
                        {data.inHouseQrToken}
                      </p>
                      <p className="text-muted">
                        Print or keep this QR behind reception. Clients scan it after barbing or hair service via <code className="font-mono">/loyalty</code>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-hairline bg-white p-6 space-y-4">
                <div className="flex items-center gap-2 text-gold-700 text-xs font-bold uppercase tracking-widest">
                  <QrCode className="h-4 w-4" />
                  Electronic Loyalty Anti-Fraud (Sec 9)
                </div>
                <h3 className="font-serif text-lg font-semibold text-navy-900">
                  Issue Single-Use 5-Minute Till QR Token
                </h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={tillServiceName}
                    onChange={(e) => setTillServiceName(e.target.value)}
                    placeholder="Qualifying paid service..."
                    className="flex-1 min-w-0 rounded-[10px] border border-hairline px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={busyKey === "issue_till_token"}
                    onClick={handleIssueTillToken}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-navy-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {busyKey === "issue_till_token" && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Generate Till Token
                  </button>
                </div>
                {issuedTillToken && (
                  <div className="rounded-[10px] bg-ivory-50 border border-hairline p-4 flex items-center justify-between gap-4">
                    <div className="text-xs space-y-1">
                      <p className="font-semibold text-navy-900">
                        Show Customer to Claim on /loyalty:
                      </p>
                      <p className="font-mono text-base font-bold text-gold-700">
                        {issuedTillToken.token}
                      </p>
                      <p className="text-muted">
                        Single use · Expires {formatLagosDateTime(issuedTillToken.expiresAt)}
                      </p>
                    </div>
                    <QrCodeDisplay value={issuedTillToken.token} size={84} />
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-hairline bg-white p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-navy-900">
                  Staff Direct Stamp / Owner Reversal
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="tel"
                    value={stampPhone}
                    onChange={(e) => setStampPhone(e.target.value)}
                    placeholder="Customer phone (0814...)"
                    className="rounded-[10px] border border-hairline px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={stampName}
                    onChange={(e) => setStampName(e.target.value)}
                    placeholder="Customer name"
                    className="rounded-[10px] border border-hairline px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={stampService}
                  onChange={(e) => setStampService(e.target.value)}
                  placeholder="Qualifying paid service"
                  className="w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
                />
                {isOwner && (
                  <input
                    type="text"
                    value={reverseReason}
                    onChange={(e) => setReverseReason(e.target.value)}
                    placeholder="Mandatory reason (for Owner stamp reversal only)"
                    className="w-full rounded-[10px] border border-hairline px-3 py-2 text-xs"
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleStaffStamp("staff_stamp")}
                    className="rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Award Paid Visit Stamp
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleStaffStamp("staff_reverse")}
                      className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700"
                    >
                      Reverse Stamp (Owner Only)
                    </button>
                  )}
                </div>
                {stampStatusMsg && (
                  <p className="text-xs font-medium text-navy-900">{stampStatusMsg}</p>
                )}
              </div>

              {/* Captured Walk-In Loyalty Visitors & Vouchers */}
              <div className="rounded-2xl border border-hairline bg-white p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-navy-900">
                  Walk-In Loyalty Clients ({data.loyaltyAccounts.length})
                </h3>
                {data.loyaltyAccounts.length === 0 ? (
                  <p className="text-xs text-muted">
                    No walk-in check-ins recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {data.loyaltyAccounts.map((acc) => {
                      const activeVouchers =
                        acc.vouchers?.filter((v) => v.status === "active") ?? [];
                      return (
                        <div
                          key={acc.id}
                          className="rounded-[10px] border border-hairline p-3 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap justify-between gap-2 font-semibold">
                            <span className="text-navy-900">
                              {acc.customerName} ({acc.phoneE164})
                            </span>
                            <span className="text-gold-700 font-bold">
                              Round {acc.round} · {acc.paidStampsInRound}/4 stamps
                            </span>
                          </div>
                          {acc.email && (
                            <p className="text-muted">Email: {acc.email}</p>
                          )}
                          {activeVouchers.map((v) => (
                            <div
                              key={v.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ivory-50 border border-gold-500/40 px-2.5 py-1.5"
                            >
                              <span className="font-mono font-bold text-navy-900">
                                {v.code} · {v.label}
                              </span>
                              <a
                                href={buildCustomerWhatsAppUrl(
                                  acc.phoneE164,
                                  `Hello ${acc.customerName}, you completed your visits at Born Elite! Your voucher code is ${v.code} (${v.label}). Show this at reception on your next visit.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-navy-800"
                              >
                                <MessageCircle className="h-3 w-3 text-gold-400" />
                                WhatsApp Voucher
                              </a>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 3: CLUB MEMBERS & IN-SALON ENROLMENT (C-08)
           ================================================================= */}
        {activeTab === "club" && isDeskOrOwner && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleInSalonEnrol}
              className="lg:col-span-5 rounded-2xl border border-hairline bg-white p-6 space-y-3"
            >
              <div className="flex items-center gap-2 text-gold-700 text-xs font-bold uppercase tracking-widest">
                <MemberCardMark className="h-4 w-4" />
                In-Salon Enrolment (C-08)
              </div>
              <h2 className="font-serif text-xl font-semibold text-navy-900">
                Enrol Member at Till (Non-Paystack)
              </h2>
              <input
                type="text"
                required
                value={enrolName}
                onChange={(e) => setEnrolName(e.target.value)}
                placeholder="Full name *"
                className="w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
              />
              <input
                type="tel"
                required
                value={enrolPhone}
                onChange={(e) => setEnrolPhone(e.target.value)}
                placeholder="Phone (0814...) *"
                className="w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                value={enrolEmail}
                onChange={(e) => setEnrolEmail(e.target.value)}
                placeholder="Email *"
                className="w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={enrolTierId}
                  onChange={(e) => setEnrolTierId(e.target.value)}
                  className="rounded-[10px] border border-hairline bg-white px-3 py-2 text-xs"
                >
                  {data.clubTiers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={enrolType}
                  onChange={(e) =>
                    setEnrolType(e.target.value as "single" | "family")
                  }
                  className="rounded-[10px] border border-hairline bg-white px-3 py-2 text-xs"
                >
                  <option value="single">Single</option>
                  <option value="family">Family</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={enrolChannel}
                  onChange={(e) =>
                    setEnrolChannel(
                      e.target.value as "cash" | "pos" | "bank_transfer"
                    )
                  }
                  className="rounded-[10px] border border-hairline bg-white px-3 py-2 text-xs"
                >
                  <option value="pos">POS Terminal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                </select>
                <input
                  type="text"
                  required
                  value={enrolProofRef}
                  onChange={(e) => setEnrolProofRef(e.target.value)}
                  placeholder="Receipt / POS Ref *"
                  className="rounded-[10px] border border-hairline px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Activate Membership &amp; Queue Printed Card
              </button>
              {enrolMsg && (
                <p className="text-xs font-medium text-emerald-700">{enrolMsg}</p>
              )}
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.memberships.length === 0 ? (
                <div className="rounded-2xl border border-hairline bg-white p-8 text-center text-xs text-muted">
                  No club memberships yet.
                </div>
              ) : (
                data.memberships.map((m) => (
                  <motion.div
                    key={m.id}
                    animate={
                      shakeId === m.id ? { x: [...SHAKE_KEYFRAMES] } : { x: 0 }
                    }
                    transition={{ duration: 0.36, ease: EASE_CALM }}
                    className={cn(
                      "rounded-2xl border border-hairline bg-white p-5 flex flex-wrap items-center justify-between gap-4 transition-colors",
                      highlightedId === m.id && "be-row-highlight"
                    )}
                  >
                    <div className="space-y-1 text-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-navy-900">
                          {m.membershipNumber}
                        </span>
                        <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                          {m.status} · {m.enrolledVia}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-navy-900">
                        {m.fullName} ({m.tierName} · {m.membershipType})
                      </p>
                      <p className="text-muted">
                        {m.phoneE164} · Covered: {m.members.length} · Print:{" "}
                        {m.printFulfilmentStatus}
                      </p>
                      {m.expiresAt && (
                        <p className="text-muted">
                          Expires {formatLagosDate(m.expiresAt)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailMember(m)}
                        className="rounded-full border border-hairline bg-ivory-50 px-3.5 py-1.5 text-[11px] font-semibold text-navy-900 hover:border-gold-500 transition-colors"
                      >
                        View Record
                      </button>

                      {isOwner && m.cardId && m.status === "active" && (
                        <button
                          type="button"
                          disabled={busyKey === `replace_card:${m.cardId}`}
                          onClick={() => handleReplaceLostCard(m.cardId!, m.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          {busyKey === `replace_card:${m.cardId}` && (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          )}
                          Deactivate Lost Card &amp; Replace
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 4: REFERRALS & GIFT CARDS
           ================================================================= */}
        {activeTab === "referrals_gifts" && isDeskOrOwner && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-hairline bg-white p-6 space-y-3">
              <h2 className="font-serif text-xl font-semibold text-navy-900">
                Referrals Awaiting Verification ({data.referrals.length})
              </h2>
              {data.referrals.length === 0 ? (
                <p className="text-xs text-muted">No referrals submitted yet.</p>
              ) : (
                data.referrals.map((r) => {
                  const isReviewing = referralReviewing?.id === r.id;
                  const isBusy =
                    busyKey === `referral:${r.id}:verified` ||
                    busyKey === `referral:${r.id}:rejected`;
                  return (
                    <motion.div
                      key={r.id}
                      animate={
                        shakeId === r.id ? { x: [...SHAKE_KEYFRAMES] } : { x: 0 }
                      }
                      transition={{ duration: 0.36, ease: EASE_CALM }}
                      className={cn(
                        "rounded-[10px] border border-hairline p-3.5 text-xs space-y-2 transition-colors",
                        highlightedId === r.id && "be-row-highlight"
                      )}
                    >
                      <div className="flex flex-wrap justify-between gap-2 font-semibold">
                        <span>
                          {r.referrerName} ({r.referrerPhoneE164}) →{" "}
                          {r.referredName} ({r.referredPhoneE164})
                        </span>
                        <span className="uppercase text-gold-700">{r.status}</span>
                      </div>
                      <p className="text-muted">
                        First Visit: {r.firstVisitDate}{" "}
                        {r.evidenceNote ? `· ${r.evidenceNote}` : ""}
                      </p>
                      {r.status === "pending" ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setReferralReviewing({
                                  id: r.id,
                                  decision: "verified",
                                  reason: "Verified paid first visit at till",
                                })
                              }
                              className="rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Approve Paid Referral
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setReferralReviewing({
                                  id: r.id,
                                  decision: "rejected",
                                  reason: "No matching paid visit found",
                                })
                              }
                              className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>

                          <AnimatePresence initial={false}>
                            {isReviewing && referralReviewing && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{
                                  duration: DURATION.adminPanel,
                                  ease: EASE_CALM,
                                }}
                                className="overflow-hidden"
                              >
                                <div className="mt-2 rounded-[10px] border border-gold-500/40 bg-ivory-50 p-3 space-y-2">
                                  <label className="block text-[11px] font-semibold text-navy-900">
                                    Staff Audit Reason ({referralReviewing.decision}) *
                                  </label>
                                  <input
                                    type="text"
                                    value={referralReviewing.reason}
                                    onChange={(e) =>
                                      setReferralReviewing({
                                        ...referralReviewing,
                                        reason: e.target.value,
                                      })
                                    }
                                    className="w-full rounded-lg border border-hairline bg-white px-2.5 py-1.5 text-xs"
                                  />
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleReviewReferral(
                                          r.id,
                                          referralReviewing.decision,
                                          referralReviewing.reason
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                                    >
                                      {isBusy && (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                      )}
                                      Confirm {referralReviewing.decision}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => setReferralReviewing(null)}
                                      className="rounded-full border border-hairline bg-white px-3 py-1 text-[11px] font-semibold text-muted"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <p className="text-[11px] text-muted">
                          Reviewed by {r.reviewedByStaffName}: {r.reviewReason}
                        </p>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="rounded-2xl border border-hairline bg-white p-6 space-y-3">
              <h2 className="font-serif text-xl font-semibold text-navy-900">
                Issued Cards Ledger ({data.cards.length})
              </h2>
              {data.cards.length === 0 ? (
                <p className="text-xs text-muted">No digital or printed cards issued yet.</p>
              ) : (
                data.cards.slice(0, 20).map((c) => (
                  <div
                    key={c.id}
                    className="rounded-[10px] border border-hairline p-3 text-xs flex justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono font-bold text-navy-900">
                        {c.cardNumber} ({c.cardType})
                      </p>
                      <p className="text-muted">
                        {c.ownerName}
                        {c.valueNgn ? ` · ${formatNaira(c.valueNgn)}` : ""}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "self-start rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                        c.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : c.status === "replaced" || c.status === "voided_refunded"
                          ? "bg-red-100 text-red-700"
                          : "bg-ivory-100 text-navy-800"
                      )}
                    >
                      {c.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 5: COMPLAINTS & FEEDBACK INBOX (NAMED-STAFF FIREWALL)
           ================================================================= */}
        {activeTab === "feedback" && isDeskOrOwner && (
          <div className="space-y-4">
            {data.feedback.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-white p-10 text-center text-xs text-muted">
                No complaints or remarks visible for your account. (Named-staff firewall automatically hides any complaint referencing the signed-in user.)
              </div>
            ) : (
              data.feedback.map((f) => {
                const ageHours =
                  fetchedAtMs > 0
                    ? (fetchedAtMs - new Date(f.createdAt).getTime()) / 3_600_000
                    : 0;
                const overdue =
                  f.type === "complaint" &&
                  f.status !== "resolved" &&
                  f.status !== "closed" &&
                  ageHours >= data.settings.complaintFirstResponseSlaHours;

                return (
                  <div
                    key={f.id}
                    className={cn(
                      "rounded-2xl border bg-white p-5 space-y-3",
                      overdue ? "border-red-300" : "border-hairline"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-navy-900">
                          {f.referenceCode}
                        </span>
                        <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase text-gold-400">
                          {f.type.replace("_", " ")} · {f.status}
                        </span>
                        {overdue && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                            <AlertTriangle className="h-3 w-3" />
                            SLA Overdue
                          </span>
                        )}
                        {f.namedStaffName && (
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                            Firewall excludes: {f.namedStaffName}
                          </span>
                        )}
                      </div>
                      <span className="text-muted">
                        {formatLagosDateTime(f.createdAt)} · {f.rating}/5
                      </span>
                    </div>

                    <p className="text-sm text-navy-900 leading-relaxed">
                      {f.message}
                    </p>
                    <p className="text-xs text-muted">
                      From: <strong>{f.customerName}</strong> ({f.customerContact}) · Category: {f.category}
                    </p>

                    <div
                      className={cn(
                        "flex flex-wrap items-center gap-2 pt-2 border-t border-hairline rounded-lg px-1 py-1 transition-colors",
                        highlightedId === f.id && "be-row-highlight"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setThreadFeedback(f)}
                        className="rounded-full bg-navy-900 px-3 py-1 text-[11px] font-semibold text-white hover:bg-navy-800 transition-colors"
                      >
                        Open Thread ({f.notes.length})
                      </button>

                      {(["in_review", "responded", "resolved"] as const).map(
                        (st) => {
                          const isBusy = busyKey === `feedback:${f.id}`;
                          return (
                            <button
                              key={st}
                              type="button"
                              disabled={isBusy || f.status === st}
                              onClick={() =>
                                handleFeedbackAction({ feedbackId: f.id, status: st })
                              }
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50",
                                f.status === st
                                  ? "border-gold-500 bg-ivory-50 text-navy-900"
                                  : "border-hairline hover:border-navy-900"
                              )}
                            >
                              {isBusy && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              Mark {st.replace("_", " ")}
                            </button>
                          );
                        }
                      )}

                      {isOwner && (
                        <button
                          type="button"
                          disabled={
                            busyKey === `feedback:${f.id}` || f.status === "closed"
                          }
                          onClick={() =>
                            handleFeedbackAction({
                              feedbackId: f.id,
                              status: "closed",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-navy-900 px-3 py-1 text-[11px] font-semibold text-navy-900 disabled:opacity-50"
                        >
                          {busyKey === `feedback:${f.id}` && (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          )}
                          Close / Archive (Owner Only)
                        </button>
                      )}

                      {isOwner &&
                        f.type === "positive_remark" &&
                        f.testimonialConsent && (
                          <button
                            type="button"
                            disabled={busyKey === `feedback:${f.id}`}
                            onClick={() =>
                              handleFeedbackAction({
                                feedbackId: f.id,
                                testimonialPublished: !f.testimonialPublished,
                              })
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold disabled:opacity-50",
                              f.testimonialPublished
                                ? "bg-emerald-700 text-white"
                                : "border border-gold-500 text-gold-700"
                            )}
                          >
                            {busyKey === `feedback:${f.id}` && (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            )}
                            {f.testimonialPublished
                              ? "Published Testimonial (Click to Revoke)"
                              : "Publish as Public Testimonial"}
                          </button>
                        )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* =================================================================
            TAB 6: REPORTS, PAYSTACK REFERENCES & AUDIT LOG
           ================================================================= */}
        {activeTab === "reports" && isDeskOrOwner && data.reports && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-hairline bg-white p-5">
                <p className="text-xs text-muted flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4 text-gold-700" />
                  Club + Gift Revenue
                </p>
                <p className="mt-2 font-serif text-2xl font-bold text-navy-900">
                  <CountUpNumber
                    value={
                      data.reports.clubRevenueNgn + data.reports.giftRevenueNgn
                    }
                    prefix="₦"
                  />
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-white p-5">
                <p className="text-xs text-muted">Member vs Walk-In Visits</p>
                <p className="mt-2 text-sm font-bold text-navy-900">
                  <CountUpNumber
                    value={data.reports.memberVisitRevenueNgn}
                    prefix="₦"
                  />{" "}
                  /{" "}
                  <CountUpNumber
                    value={data.reports.walkInVisitRevenueNgn}
                    prefix="₦"
                  />
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ivory-100">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: EASE_GLASS }}
                    style={{
                      transformOrigin: "left",
                      width: `${Math.max(
                        8,
                        Math.round(
                          (data.reports.memberVisitRevenueNgn /
                            Math.max(
                              1,
                              data.reports.memberVisitRevenueNgn +
                                data.reports.walkInVisitRevenueNgn
                            )) *
                            100
                        )
                      )}%`,
                    }}
                    className="h-full rounded-full bg-gold-500"
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-hairline bg-white p-5">
                <p className="text-xs text-muted">Gift Cards Sold / Used</p>
                <p className="mt-2 font-serif text-2xl font-bold text-navy-900">
                  <CountUpNumber value={data.reports.giftCardsSold} /> /{" "}
                  <CountUpNumber value={data.reports.giftCardsRedeemed} />
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-white p-5">
                <p className="text-xs text-muted">Active Club / Renewals Due</p>
                <p className="mt-2 font-serif text-2xl font-bold text-navy-900">
                  <CountUpNumber value={data.reports.activeClubMembers} /> /{" "}
                  <CountUpNumber value={data.reports.renewalsDueCount} />
                </p>
              </div>
            </div>

            {isOwner && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-hairline bg-white p-5 space-y-3">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Payments &amp; Paystack References (Owner Only)
                  </h3>
                  {data.payments.length === 0 ? (
                    <p className="text-xs text-muted">No payments logged yet.</p>
                  ) : (
                    data.payments.slice(0, 15).map((p) => (
                      <div
                        key={p.id}
                        className="rounded-[10px] border border-hairline p-3 text-xs flex justify-between"
                      >
                        <div>
                          <p className="font-mono font-bold text-navy-900">
                            {p.reference}
                          </p>
                          <p className="text-muted">
                            {p.customerName} · {p.purpose} ({p.channel})
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-navy-900">
                            {formatNaira(p.amountNgn)}
                          </p>
                          <span className="uppercase text-[10px] font-bold text-gold-700">
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-2xl border border-hairline bg-white p-5 space-y-3">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Immutable Privileged Audit Log
                  </h3>
                  {data.auditLogs.length === 0 ? (
                    <p className="text-xs text-muted">No audit events recorded yet.</p>
                  ) : (
                    data.auditLogs.slice(0, 15).map((a) => (
                      <div
                        key={a.id}
                        className="rounded-[10px] border border-hairline p-2.5 text-xs"
                      >
                        <p className="font-semibold text-navy-900">
                          {a.action}{" "}
                          <span className="text-muted font-normal">
                            by {a.actorName}
                          </span>
                        </p>
                        {a.reason && <p className="text-muted">{a.reason}</p>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TAB 7: NO-DEV CMS & CATALOGUE EDITOR (OWNER ONLY)
           ================================================================= */}
        {activeTab === "cms" && isOwner && (
          <div className="rounded-2xl border border-hairline bg-white p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-gold-700 text-xs font-bold uppercase tracking-widest">
                  <Settings className="h-4 w-4" />
                  No-Developer Service &amp; Price Manager
                </div>
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Edit All {data.catalogue.length} Section 14 Items Live
                </h2>
              </div>
              <input
                type="search"
                value={cmsSearch}
                onChange={(e) => setCmsSearch(e.target.value)}
                placeholder="Search item to edit..."
                className="w-full sm:w-72 rounded-full border border-hairline px-4 py-2 text-sm"
              />
            </div>

            {cmsMsg && (
              <div className="rounded-[10px] bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800 inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {cmsMsg}
              </div>
            )}

            {editingItem && (
              <form
                onSubmit={handleSaveCatalogueEdit}
                className="rounded-2xl border border-gold-500 bg-ivory-50 p-5 space-y-3"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                  Editing {editingItem.id} (Section {editingItem.prdSection})
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, name: e.target.value })
                    }
                    className="sm:col-span-2 rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingItem.priceNgn}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        priceNgn: Number(e.target.value),
                      })
                    }
                    className="rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="number"
                    min={5}
                    value={editingItem.durationMinutes ?? 45}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                    placeholder="Duration mins"
                    className="rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={editingItem.description ?? ""}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        description: e.target.value,
                      })
                    }
                    placeholder="Customer description (optional)"
                    className="sm:col-span-2 rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-full bg-navy-900 px-5 py-2 text-xs font-semibold text-white"
                  >
                    Save Changes Live
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="max-h-96 overflow-y-auto divide-y divide-hairline">
              {data.catalogue
                .filter(
                  (c) =>
                    !cmsSearch.trim() ||
                    c.name.toLowerCase().includes(cmsSearch.toLowerCase()) ||
                    c.subcategory.toLowerCase().includes(cmsSearch.toLowerCase())
                )
                .map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">{item.name}</p>
                      <p className="text-muted">
                        Sec {item.prdSection} · {item.subcategory} ·{" "}
                        {item.durationMinutes ? `${item.durationMinutes}m` : "Product"}
                      </p>
                      {item.gate0Flag && (
                        <p className="text-[11px] text-amber-800 font-medium">
                          Flag: {item.gate0Flag}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-navy-900">
                        {formatNaira(item.priceNgn, item.isFromPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className="rounded-full border border-hairline px-3 py-1 font-semibold hover:border-navy-900"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
        </motion.div>
      </div>

      {/* Booking Detail Drawer */}
      <AnimatePresence>
        {detailBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
            className="fixed inset-0 z-50 flex justify-end bg-navy-950/55 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`Booking details for ${detailBooking.bookingRef}`}
            onClick={() => setDetailBooking(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, x: 24 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.97, x: 24 }}
              transition={{ duration: DURATION.modalScale, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-xs font-bold text-gold-700">
                    {detailBooking.bookingRef}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                    {detailBooking.customerName}
                  </h3>
                  <p className="text-xs text-muted">
                    {detailBooking.customerPhoneE164}
                    {detailBooking.customerEmail
                      ? ` · ${detailBooking.customerEmail}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailBooking(null)}
                  aria-label="Close booking details"
                  className="rounded-full border border-hairline p-2 text-navy-900 hover:bg-ivory-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-hairline bg-ivory-50 p-4 text-xs">
                <div>
                  <span className="text-muted block">Service</span>
                  <strong className="text-navy-900">
                    {detailBooking.serviceNameSnapshot}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Status</span>
                  <strong className="uppercase text-gold-700">
                    {detailBooking.status}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Scheduled Time</span>
                  <strong className="text-navy-900">
                    {formatLagosDateTime(detailBooking.scheduledStart)}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Rate</span>
                  <strong className="text-navy-900">
                    {formatNaira(
                      detailBooking.priceChargedNgn,
                      detailBooking.isFromPriceSnapshot
                    )}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Specialist</span>
                  <strong className="text-navy-900">
                    {detailBooking.assignedStaffName ?? "Assigned at Salon"}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Price Tier</span>
                  <strong className="text-navy-900 capitalize">
                    {detailBooking.priceCategory.replaceAll("_", " ")}
                  </strong>
                </div>
              </div>

              {(detailBooking.hairstyleName ||
                detailBooking.hairstyleDescription ||
                detailBooking.hairstyleSignedUrl) && (
                <div className="rounded-xl border border-hairline p-4 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
                    Hairstyle Brief &amp; Reference Photo
                  </p>
                  {detailBooking.hairstyleName && (
                    <p className="text-sm font-semibold text-navy-900">
                      {detailBooking.hairstyleName}
                    </p>
                  )}
                  {detailBooking.hairstyleDescription && (
                    <p className="text-xs leading-relaxed text-muted">
                      {detailBooking.hairstyleDescription}
                    </p>
                  )}
                  {detailBooking.hairstyleSignedUrl && (
                    <div className="space-y-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={detailBooking.hairstyleSignedUrl}
                        alt={
                          detailBooking.hairstyleName ||
                          "Booking hairstyle reference"
                        }
                        className="max-h-56 w-full rounded-xl bg-navy-950/5 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setLightboxBooking(detailBooking)}
                        className="rounded-full border border-hairline px-3.5 py-1.5 text-[11px] font-semibold text-navy-900 hover:border-gold-500"
                      >
                        Open Full-Size Photo Lightbox
                      </button>
                    </div>
                  )}
                </div>
              )}

              {detailBooking.notes && (
                <div className="rounded-xl border border-hairline p-4 text-xs">
                  <p className="font-semibold text-navy-900">Booking Notes</p>
                  <p className="mt-1 text-muted">{detailBooking.notes}</p>
                </div>
              )}

              <div className="border-t border-hairline pt-4 space-y-2">
                <p className="text-xs font-semibold text-navy-900">
                  Update Appointment Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "booked",
                      "arrived",
                      "completed",
                      "cancelled",
                      "no_show",
                    ] as const
                  ).map((st) => {
                    const isOpBusy =
                      busyKey === `booking:${detailBooking.id}:${st}`;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={isOpBusy || detailBooking.status === st}
                        onClick={() =>
                          handleBookingStatus(detailBooking.id, st)
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase transition-colors",
                          detailBooking.status === st
                            ? "bg-navy-900 text-gold-400"
                            : "border border-hairline text-navy-900 hover:border-gold-500"
                        )}
                      >
                        {isOpBusy && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        {st.replace("_", " ")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Member Record Modal */}
      <AnimatePresence>
        {detailMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`Member record for ${detailMember.fullName}`}
            onClick={() => setDetailMember(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: DURATION.modalScale, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <span className="inline-block rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-gold-400">
                    {detailMember.membershipNumber} · {detailMember.status}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-navy-900">
                    {detailMember.fullName}
                  </h3>
                  <p className="text-xs text-muted">
                    {detailMember.phoneE164} · {detailMember.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailMember(null)}
                  aria-label="Close member record"
                  className="rounded-full border border-hairline p-2 text-navy-900 hover:bg-ivory-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-hairline bg-ivory-50 p-4 text-xs">
                <div>
                  <span className="text-muted block">Plan &amp; Scope</span>
                  <strong className="text-navy-900">
                    {detailMember.tierName} ({detailMember.membershipType})
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Enrolment Channel</span>
                  <strong className="text-navy-900 uppercase">
                    {detailMember.enrolledVia}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Print &amp; Delivery</span>
                  <strong className="text-navy-900">
                    {detailMember.printFulfilmentStatus.replaceAll("_", " ")} (
                    {detailMember.deliveryMethod})
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Expiry</span>
                  <strong className="text-navy-900">
                    {detailMember.expiresAt
                      ? formatLagosDate(detailMember.expiresAt)
                      : "Pending activation"}
                  </strong>
                </div>
                {detailMember.deliveryAddress && (
                  <div className="col-span-2">
                    <span className="text-muted block">Delivery Address</span>
                    <strong className="text-navy-900">
                      {detailMember.deliveryAddress}
                    </strong>
                  </div>
                )}
                {detailMember.personalClipperIncluded && (
                  <div className="col-span-2">
                    <span className="text-muted block">
                      Personal Clipper Storage
                    </span>
                    <strong className="text-navy-900">
                      {detailMember.clipperStorageStatus ??
                        "Included, tagged at station"}
                    </strong>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-navy-900">
                  Covered Members ({detailMember.members.length})
                </p>
                {detailMember.members.length === 0 ? (
                  <p className="text-xs text-muted">Primary holder only.</p>
                ) : (
                  <div className="space-y-1.5">
                    {detailMember.members.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between rounded-lg border border-hairline px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-navy-900">
                          {sub.fullName}{" "}
                          <span className="text-muted">({sub.relationship})</span>
                        </span>
                        <span className="text-[11px] text-muted">
                          {sub.isMinor ? "Minor" : sub.phoneE164 || "Adult"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {isOwner &&
                detailMember.cardId &&
                detailMember.status === "active" && (
                  <div className="border-t border-hairline pt-4">
                    <button
                      type="button"
                      disabled={busyKey === `replace_card:${detailMember.cardId}`}
                      onClick={() =>
                        handleReplaceLostCard(
                          detailMember.cardId!,
                          detailMember.id
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      {busyKey === `replace_card:${detailMember.cardId}` && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Deactivate Lost Card &amp; Issue Replacement QR
                    </button>
                  </div>
                )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Complaint & Feedback Thread Drawer */}
      <AnimatePresence>
        {threadFeedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
            className="fixed inset-0 z-50 flex justify-end bg-navy-950/55 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`Feedback thread ${threadFeedback.referenceCode}`}
            onClick={() => setThreadFeedback(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, x: 24 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.97, x: 24 }}
              transition={{ duration: DURATION.modalScale, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-xs font-bold text-gold-700">
                    {threadFeedback.referenceCode} ·{" "}
                    {threadFeedback.type.replace("_", " ")}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-navy-900">
                    {threadFeedback.isAnonymous
                      ? "Anonymous Submission"
                      : threadFeedback.customerName}
                  </h3>
                  {!threadFeedback.isAnonymous && (
                    <p className="text-xs text-muted">
                      {threadFeedback.customerContact}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setThreadFeedback(null)}
                  aria-label="Close complaint thread"
                  className="rounded-full border border-hairline p-2 text-navy-900 hover:bg-ivory-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl border border-hairline bg-ivory-50 p-4 space-y-2 text-xs">
                <div className="flex flex-wrap justify-between gap-2 text-[11px] font-semibold uppercase text-gold-700">
                  <span>{threadFeedback.category}</span>
                  <span>Rating {threadFeedback.rating}/5</span>
                </div>
                <p className="text-sm leading-relaxed text-navy-900">
                  {threadFeedback.message}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div>
                  <label className="block font-semibold text-navy-900 mb-1">
                    Assigned Staff
                  </label>
                  <select
                    value={threadFeedback.assignedStaffId ?? ""}
                    disabled={busyKey === `feedback:${threadFeedback.id}`}
                    onChange={(e) =>
                      handleFeedbackAction({
                        feedbackId: threadFeedback.id,
                        assignedStaffId: e.target.value,
                      })
                    }
                    className="w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {INITIAL_STAFF.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-navy-900 mb-1">
                    Workflow Status
                  </label>
                  <select
                    value={threadFeedback.status}
                    disabled={busyKey === `feedback:${threadFeedback.id}`}
                    onChange={(e) =>
                      handleFeedbackAction({
                        feedbackId: threadFeedback.id,
                        status: e.target.value as FeedbackRecord["status"],
                      })
                    }
                    className="w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-xs capitalize"
                  >
                    {(
                      ["new", "in_review", "responded", "resolved", "closed"] as const
                    ).map((st) => (
                      <option key={st} value={st}>
                        {st.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-navy-900">
                  Case Thread &amp; Audit Notes ({threadFeedback.notes.length})
                </p>
                {threadFeedback.notes.length === 0 ? (
                  <p className="text-xs text-muted">
                    No staff notes or client replies logged yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {threadFeedback.notes.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          "rounded-xl border p-3 text-xs space-y-1",
                          n.isInternal
                            ? "border-gold-500/35 bg-ivory-50"
                            : "border-hairline bg-white"
                        )}
                      >
                        <div className="flex justify-between gap-2 text-[11px] font-semibold">
                          <span className="text-navy-900">
                            {n.authorStaffName}
                          </span>
                          <span className="text-gold-700 uppercase">
                            {n.isInternal ? "Internal Note" : "Response"}
                          </span>
                        </div>
                        <p className="text-navy-900 leading-relaxed">
                          {n.body}
                        </p>
                        <p className="text-[10px] text-muted">
                          {formatLagosDateTime(n.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!threadNoteText.trim()) return;
                  handleFeedbackAction({
                    feedbackId: threadFeedback.id,
                    noteBody: threadNoteText.trim(),
                    isInternalNote: threadNoteInternal,
                    status:
                      !threadNoteInternal && threadFeedback.status === "new"
                        ? "responded"
                        : undefined,
                  });
                }}
                className="border-t border-hairline pt-4 space-y-3"
              >
                <textarea
                  rows={3}
                  value={threadNoteText}
                  onChange={(e) => setThreadNoteText(e.target.value)}
                  placeholder="Write an investigation note or customer resolution reply..."
                  className="w-full rounded-xl border border-hairline p-3 text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={threadNoteInternal}
                      onChange={(e) => setThreadNoteInternal(e.target.checked)}
                      className="rounded border-hairline"
                    />
                    Internal staff note only
                  </label>
                  <button
                    type="submit"
                    disabled={
                      !threadNoteText.trim() ||
                      busyKey === `feedback:${threadFeedback.id}`
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
                  >
                    {busyKey === `feedback:${threadFeedback.id}` && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Save to Thread
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Size Hairstyle Photo Lightbox (Sec 3) */}
      <AnimatePresence>
        {lightboxBooking && lightboxBooking.hairstyleSignedUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.adminPanel, ease: EASE_CALM }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Full-size hairstyle photo"
            onClick={() => setLightboxBooking(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: DURATION.modalScale, ease: EASE_GLASS }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full rounded-2xl bg-white p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <div>
                  <p className="text-xs font-bold uppercase text-gold-700">
                    {lightboxBooking.bookingRef} · {lightboxBooking.customerName}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    {lightboxBooking.hairstyleName || lightboxBooking.serviceNameSnapshot}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxBooking(null)}
                  className="rounded-full border border-hairline p-2 hover:bg-ivory-100"
                  aria-label="Close full-size preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxBooking.hairstyleSignedUrl}
                alt="Full-size customer hairstyle inspiration"
                className="max-h-[70vh] w-full rounded-[10px] object-contain bg-navy-950"
              />
              {lightboxBooking.hairstyleDescription && (
                <p className="text-xs text-muted">
                  <strong>Customer Notes:</strong> {lightboxBooking.hairstyleDescription}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calm Gliding Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={
              toastVariant === "error"
                ? { opacity: 1, y: 0, scale: 1, x: [...SHAKE_KEYFRAMES] }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: DURATION.toastSlide, ease: EASE_GLASS }}
            className={cn(
              "fixed bottom-5 right-4 sm:right-6 z-50 flex max-w-sm items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg",
              toastVariant === "error"
                ? "border-red-300 bg-white text-red-800"
                : "border-gold-500/50 bg-navy-900 text-white"
            )}
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast("")}
              aria-label="Dismiss notification"
              className="rounded-full p-1 hover:bg-white/10"
            >
              <X
                className={cn(
                  "h-3.5 w-3.5",
                  toastVariant === "error" ? "text-red-700" : "text-gold-400"
                )}
              />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
