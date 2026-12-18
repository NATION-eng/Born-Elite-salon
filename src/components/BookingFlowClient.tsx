"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useHydratedReducedMotion } from "./motion/useHydratedReducedMotion";
import {
  AlertCircle,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  UploadCloud,
  UserCheck,
} from "lucide-react";
import { BraidMark } from "@/components/BrandMarks";
import { CelebrationCheck } from "@/components/motion/GlassPrimitives";
import {
  BOOKING_CATEGORIES,
  type BookingCategory,
  type CatalogueItem,
} from "@/lib/catalogue";
import { UPLOAD_RULES } from "@/lib/config";
import {
  DURATION,
  EASE_CALM,
  EASE_GLASS,
  SHAKE_KEYFRAMES,
} from "@/lib/motion";
import type { StaffProfile } from "@/lib/types";
import {
  buildWhatsAppUrl,
  cn,
  formatLagosDateTime,
  formatNaira,
} from "@/lib/utils";

interface LagosClockSnapshot {
  today: string;
  tomorrow: string;
  nextWeek: string;
  oneMonth: string;
  twoMonths: string;
  maxDate: string;
  nowMins: number;
}

interface BookingFlowClientProps {
  services: CatalogueItem[];
  bookableStaff: StaffProfile[];
  initialCategory?: BookingCategory;
  initialServiceId?: string;
  initialClock: LagosClockSnapshot;
}

const TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

function getSlotLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === 7) return "1 week";
  if (days === 30) return "1 month";
  return "2 months";
}

export function BookingFlowClient({
  services,
  bookableStaff,
  initialCategory,
  initialServiceId,
  initialClock,
}: BookingFlowClientProps) {
  const prefersReduced = useHydratedReducedMotion();
  const initialService = initialServiceId
    ? services.find((s) => s.id === initialServiceId)
    : undefined;

  const [category, setCategory] = useState<BookingCategory>(
    initialCategory ??
      (initialService && initialService.category !== "product"
        ? (initialService.category as BookingCategory)
        : "male")
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialService?.id ?? ""
  );
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [serviceSearch, setServiceSearch] = useState("");
  const [assignedStaffId, setAssignedStaffId] = useState<string>("");
  const lagosClock = initialClock;
  const firstOpenToday = TIME_SLOTS.find((slot) => {
    const [h, m] = slot.split(":").map(Number);
    return h * 60 + m >= lagosClock.nowMins + 30;
  });
  const [dateStr, setDateStr] = useState<string>(
    firstOpenToday ? lagosClock.today : lagosClock.tomorrow
  );
  const [timeStr, setTimeStr] = useState<string>(firstOpenToday ?? "11:00");

  const isSlotPastToday = (slot: string): boolean => {
    if (dateStr !== lagosClock.today) return false;
    const [h, m] = slot.split(":").map(Number);
    return h * 60 + m < lagosClock.nowMins + 30;
  };

  // Customer fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");

  // Female-category hair fields (Sec 3 / C-13)
  const [hairstyleName, setHairstyleName] = useState("");
  const [hairstyleDescription, setHairstyleDescription] = useState("");
  const [photoStoragePath, setPhotoStoragePath] = useState<string>("");
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState("");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Kids guardian fields (NDPA 2023)
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errorSeq, setErrorSeq] = useState(0);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingRef: string;
    serviceNameSnapshot: string;
    priceChargedNgn: number;
    priceAtBookingNgn: number;
    isFromPriceSnapshot: boolean;
    priceCategory: string;
    scheduledStart: string;
    assignedStaffName?: string;
    hairstyleName?: string;
    hasPhoto: boolean;
  } | null>(null);

  const categoryServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCat =
        s.category === category || Boolean(s.sharedIn?.includes(category));
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.subcategory.toLowerCase().includes(q)
      );
    });
  }, [services, category, serviceSearch]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId),
    [services, selectedServiceId]
  );

  const availableAddOns = useMemo(() => {
    if (!selectedService) return [];
    if (selectedService.prdSection === "14.8") {
      return services.filter((s) => s.prdSection === "14.8" && s.isAddOn);
    }
    if (
      selectedService.prdSection === "14.9" &&
      selectedService.subcategory === "Lashes & Brows"
    ) {
      return services.filter((s) => s.id === "sp-07");
    }
    return [];
  }, [services, selectedService]);

  const matchingStaff = useMemo(
    () => bookableStaff.filter((st) => st.categories.includes(category)),
    [bookableStaff, category]
  );

  const showHairstyleFields =
    Boolean(selectedService?.isHairService) &&
    (category === "female" || category === "male");

  const estimatedTotalNgn = useMemo(() => {
    if (!selectedService) return 0;
    const addOnSum = selectedAddOnIds.reduce((sum, id) => {
      const found = services.find((s) => s.id === id);
      return sum + (found?.priceNgn ?? 0);
    }, 0);
    return selectedService.priceNgn + addOnSum;
  }, [selectedService, selectedAddOnIds, services]);

  // Continuous flow progress calculation
  const completedSteps = confirmedBooking
    ? 4
    : customerName.trim().length >= 2 && customerPhone.trim().length >= 8
    ? 3
    : selectedService
    ? 2
    : 1;
  const progressPercent = (completedSteps / 4) * 100;

  // Real XHR upload with animated progress tracking (0 -> 85% transfer -> 100% sanitized WebP)
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    if (file.size > UPLOAD_RULES.maxBytes) {
      setUploadError(
        "Photo is larger than 5 MB. Please select a smaller photo."
      );
      return;
    }

    setUploadingPhoto(true);
    setUploadProgress(12);
    setUploadStage("Uploading photo...");

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads/hairstyle");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.min(82, Math.max(15, Math.round((ev.loaded / ev.total) * 82)));
        setUploadProgress(pct);
        if (pct >= 75) {
          setUploadStage("Stripping EXIF & optimizing securely...");
        }
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText) as {
          ok?: boolean;
          storagePath?: string;
          signedPreviewUrl?: string;
          error?: string;
        };
        if (
          xhr.status < 200 ||
          xhr.status >= 300 ||
          !data.ok ||
          !data.storagePath ||
          !data.signedPreviewUrl
        ) {
          throw new Error(data.error ?? "Photo upload failed.");
        }
        setUploadProgress(100);
        setUploadStage("Preview ready");
        setPhotoStoragePath(data.storagePath);
        setPhotoPreviewUrl(data.signedPreviewUrl);
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : "Could not upload photo."
        );
      } finally {
        setUploadingPhoto(false);
      }
    };

    xhr.onerror = () => {
      setUploadError("Network error while uploading photo. Please retry.");
      setUploadingPhoto(false);
    };

    xhr.send(formData);
  };

  const handleRemovePhoto = () => {
    setPhotoStoragePath("");
    setPhotoPreviewUrl("");
    setUploadProgress(0);
    setUploadStage("");
    setUploadError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const triggerError = (msg: string) => {
    setSubmitError(msg);
    setErrorSeq((s) => s + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!selectedService) {
      triggerError("Please select a service first.");
      return;
    }

    if (!dateStr || (lagosClock && dateStr < lagosClock.today) || isSlotPastToday(timeStr)) {
      triggerError("Choose today (upcoming time) or a future date.");
      return;
    }

    setSubmitting(true);
    try {
      const scheduledStartIso = new Date(
        `${dateStr}T${timeStr}:00+01:00`
      ).toISOString();

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          category,
          serviceId: selectedService.id,
          addOnIds: selectedAddOnIds,
          assignedStaffId: assignedStaffId || undefined,
          scheduledStartIso,
          hairstyleName: showHairstyleFields ? hairstyleName : undefined,
          hairstyleDescription: showHairstyleFields
            ? hairstyleDescription
            : undefined,
          hairstylePhotoPath: showHairstyleFields
            ? photoStoragePath || undefined
            : undefined,
          guardianName: category === "kids" ? guardianName : undefined,
          guardianPhone: category === "kids" ? guardianPhone : undefined,
          notes,
          consentAccepted,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        booking?: {
          bookingRef: string;
          serviceNameSnapshot: string;
          priceChargedNgn: number;
          priceAtBookingNgn: number;
          isFromPriceSnapshot: boolean;
          priceCategory: string;
          scheduledStart: string;
          assignedStaffName?: string;
          hairstyleName?: string;
          hairstylePhotoPath?: string;
        };
      };

      if (!res.ok || !data.ok || !data.booking) {
        throw new Error(data.error ?? "Booking could not be confirmed.");
      }

      setConfirmedBooking({
        ...data.booking,
        hasPhoto: Boolean(data.booking.hairstylePhotoPath),
      });
    } catch (err) {
      triggerError(
        err instanceof Error ? err.message : "Booking failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    { num: 1, label: "Category" },
    { num: 2, label: "Service & Prep" },
    { num: 3, label: "Slot & Details" },
    { num: 4, label: "Confirmed" },
  ];

  return (
    <div className="space-y-6">
      {/* Continuous Animated Progress Indicator */}
      <div className="rounded-2xl border border-hairline bg-white p-4 sm:px-6">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
          {stepLabels.map((st) => {
            const reached = completedSteps >= st.num;
            return (
              <div
                key={st.num}
                className={cn(
                  "flex items-center gap-2 transition-colors",
                  reached ? "text-navy-900" : "text-muted"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors",
                    reached
                      ? "bg-navy-900 text-gold-400"
                      : "bg-ivory-100 text-muted"
                  )}
                >
                  {st.num}
                </span>
                <span className="hidden sm:inline">{st.label}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ivory-100">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
            className="h-full rounded-full bg-gradient-to-r from-navy-900 via-navy-800 to-gold-500"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {confirmedBooking ? (
          <motion.div
            key="confirmed-screen"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
            className="mx-auto max-w-2xl rounded-2xl border border-hairline bg-white p-6 sm:p-10 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <CelebrationCheck />
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-700">
                  Booking Confirmed
                </p>
                <h2 className="font-serif text-2xl font-semibold text-navy-900">
                  Your Slot Is Reserved
                </h2>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-navy-900 p-5 text-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <span className="text-xs uppercase tracking-wider text-white/70">
                  Booking Reference
                </span>
                <span className="font-mono text-lg font-bold text-gold-400">
                  {confirmedBooking.bookingRef}
                </span>
              </div>

              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-white/60">Service</p>
                  <p className="font-semibold">
                    {confirmedBooking.serviceNameSnapshot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Date &amp; Time (WAT)</p>
                  <p className="font-semibold">
                    {formatLagosDateTime(confirmedBooking.scheduledStart)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Price Estimate / Rate</p>
                  <p className="font-semibold text-gold-400">
                    {formatNaira(
                      confirmedBooking.priceChargedNgn,
                      confirmedBooking.isFromPriceSnapshot
                    )}{" "}
                    <span className="text-[11px] text-white/70 font-normal">
                      ({confirmedBooking.priceCategory.replaceAll("_", " ")})
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/60">Specialist</p>
                  <p className="font-semibold">
                    {confirmedBooking.assignedStaffName ??
                      "First Available Specialist"}
                  </p>
                </div>
              </div>

              {(confirmedBooking.hairstyleName || confirmedBooking.hasPhoto) && (
                <div className="rounded-[10px] bg-white/10 p-3 text-xs text-white/85">
                  Hairstyle details
                  {confirmedBooking.hasPhoto ? " & reference photo" : ""} attached
                  for stylist prep:{" "}
                  <strong>{confirmedBooking.hairstyleName || "Saved"}</strong>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-muted leading-relaxed">
              Reminders are scheduled for <strong>30 minutes</strong> and{" "}
              <strong>15 minutes</strong> before your slot. Save your booking
              reference above to check status anytime on the{" "}
              <Link href="/lookup" className="underline text-navy-900 font-medium">
                Booking Lookup
              </Link>{" "}
              page.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  `Hello Born Elite, I have booked ${
                    confirmedBooking.serviceNameSnapshot
                  } on ${formatLagosDateTime(
                    confirmedBooking.scheduledStart
                  )}. Ref: ${confirmedBooking.bookingRef}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white be-lift hover:bg-navy-800"
              >
                <MessageCircle className="h-4 w-4 text-gold-400" />
                Send Summary on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  setSelectedAddOnIds([]);
                  handleRemovePhoto();
                  setHairstyleName("");
                  setHairstyleDescription("");
                }}
                className="rounded-full border border-hairline px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-ivory-100"
              >
                Book Another Appointment
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="booking-form"
            initial={prefersReduced ? false : { opacity: 0.9, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.portalStep, ease: EASE_CALM }}
            onSubmit={handleSubmit}
            className="grid gap-8 lg:grid-cols-12"
          >
            {/* Left 7 Columns */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: 4 Equal Categories with shared layoutId indicator */}
              <section className="rounded-2xl border border-hairline bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-700">
                      Step 1
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-navy-900">
                      Select Booking Category
                    </h2>
                  </div>
                  <span className="text-xs text-muted">4 equal booking paths</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {BOOKING_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setCategory(cat.id);
                          setSelectedServiceId("");
                          setSelectedAddOnIds([]);
                          setAssignedStaffId("");
                        }}
                        className={cn(
                          "relative rounded-[10px] border p-3 text-left transition-colors overflow-hidden",
                          active
                            ? "border-navy-900 text-white"
                            : "border-hairline bg-ivory-50 text-navy-900 hover:border-gold-500"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="be-booking-cat"
                            transition={{
                              duration: DURATION.portalStep,
                              ease: EASE_GLASS,
                            }}
                            className="absolute inset-0 bg-navy-900"
                          />
                        )}
                        <span className="relative z-10 block font-serif text-base font-semibold">
                          {cat.label}
                        </span>
                        <span
                          className={cn(
                            "relative z-10 mt-1 block text-[11px] leading-snug",
                            active ? "text-white/75" : "text-muted"
                          )}
                        >
                          {cat.highlights.split(" · ").slice(0, 2).join(" · ")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 2: Sliding Service Panel per Category */}
              <section className="rounded-2xl border border-hairline bg-white p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-700">
                      Step 2
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-navy-900">
                      Choose Service &amp; Price
                    </h2>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      type="search"
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      placeholder="Filter services..."
                      aria-label="Filter category services"
                      className="w-full rounded-full border border-hairline bg-ivory-50 py-2 pl-9 pr-3 text-xs text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={category}
                    initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.22, ease: EASE_CALM }}
                    className="mt-4 max-h-80 overflow-y-auto pr-1 space-y-2"
                  >
                    {categoryServices.map((svc) => {
                      const selected = svc.id === selectedServiceId;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => {
                            setSelectedServiceId(svc.id);
                            setSelectedAddOnIds([]);
                          }}
                          className={cn(
                            "w-full flex items-center justify-between gap-3 rounded-[10px] border p-3.5 text-left transition-colors",
                            selected
                              ? "border-gold-500 bg-navy-900 text-white"
                              : "border-hairline bg-white text-navy-900 hover:border-gold-500"
                          )}
                        >
                          <div>
                            <p className="text-sm font-semibold">{svc.name}</p>
                            <p
                              className={cn(
                                "mt-0.5 text-[11px]",
                                selected ? "text-white/75" : "text-muted"
                              )}
                            >
                              {svc.subcategory} · {svc.durationMinutes ?? 45} mins
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 text-sm font-bold",
                              selected ? "text-gold-400" : "text-navy-900"
                            )}
                          >
                            {formatNaira(svc.priceNgn, svc.isFromPrice)}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {availableAddOns.length > 0 && (
                  <div className="mt-5 border-t border-hairline pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                      Optional Add-Ons
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {availableAddOns.map((addon) => {
                        const active = selectedAddOnIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddOn(addon.id)}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                              active
                                ? "border-navy-900 bg-navy-900 text-white"
                                : "border-hairline bg-ivory-50 text-navy-900 hover:border-gold-500"
                            )}
                          >
                            {addon.name} (+
                            {formatNaira(addon.priceNgn, addon.isFromPrice)})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* Step 3: Female Hairstyle Name, Description & Animated Photo Upload */}
              <AnimatePresence>
                {showHairstyleFields && (
                  <motion.section
                    key="hairstyle-prep"
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{
                      duration: DURATION.portalStep,
                      ease: EASE_GLASS,
                    }}
                    className="rounded-2xl border border-gold-500/45 bg-ivory-50 p-6"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-700">
                        <BraidMark className="h-3.5 w-3.5" /> Step 3 · Hairstyle
                        Prep
                      </span>
                      <h2 className="mt-1 font-serif text-xl font-semibold text-navy-900">
                        {category === "female"
                          ? "Hairstyle Name, Notes & Reference Photo"
                          : "Optional Style Name & Reference Photo"}
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        Your stylist sees your requested hairstyle name, written notes, and reference photo in the salon dashboard before you arrive.
                      </p>
                    </div>

                    <div className="mt-4 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-navy-900">
                          Hairstyle Name{" "}
                          {category === "female" ? "(Recommended)" : "(Optional)"}
                        </label>
                        <input
                          type="text"
                          value={hairstyleName}
                          onChange={(e) => setHairstyleName(e.target.value)}
                          placeholder="e.g. Waist-length knotless boho braids with curled ends"
                          className="mt-1.5 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy-900">
                          Written Description / Length / Parting Notes
                        </label>
                        <textarea
                          rows={3}
                          value={hairstyleDescription}
                          onChange={(e) =>
                            setHairstyleDescription(e.target.value)
                          }
                          placeholder="Share preferred size, parting, colour/attachment notes, or special requests..."
                          className="mt-1.5 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy-900">
                          Upload reference photo (max 5 MB)
                        </label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={UPLOAD_RULES.acceptAttr}
                          onChange={handlePhotoChange}
                          className="sr-only"
                          id="hairstyle-photo-input"
                        />

                        {!photoPreviewUrl ? (
                          <label
                            htmlFor="hairstyle-photo-input"
                            className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold-500/50 bg-white px-4 py-6 text-center transition-colors hover:border-navy-900"
                          >
                            {uploadingPhoto ? (
                              <div className="w-full max-w-xs space-y-2.5">
                                <Loader2 className="mx-auto h-6 w-6 animate-spin text-navy-900" />
                                <p className="text-xs font-semibold text-navy-900">
                                  {uploadStage} ({uploadProgress}%)
                                </p>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-ivory-100">
                                  <motion.div
                                    animate={{ width: `${uploadProgress}%` }}
                                    transition={{ duration: 0.2, ease: EASE_CALM }}
                                    className="h-full bg-navy-900"
                                  />
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-2 text-navy-900">
                                  <UploadCloud className="h-5 w-5 text-gold-700" />
                                  <Camera className="h-5 w-5 text-gold-700" />
                                </div>
                                <p className="mt-2 text-sm font-semibold text-navy-900">
                                  Tap to choose photo or take with camera
                                </p>
                                <p className="mt-1 text-[11px] text-muted">
                                  JPG, PNG, WebP, or iPhone photo · EXIF/location data stripped automatically
                                </p>
                              </>
                            )}
                          </label>
                        ) : (
                          <motion.div
                            initial={
                              prefersReduced ? false : { opacity: 0, scale: 0.96 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: DURATION.portalStep,
                              ease: EASE_GLASS,
                            }}
                            className="mt-2 rounded-2xl border border-hairline bg-white p-3"
                          >
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photoPreviewUrl}
                                alt="Uploaded hairstyle preview"
                                className="h-32 w-32 rounded-[10px] object-cover border border-hairline shrink-0"
                              />
                              <div className="space-y-2">
                                <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Photo preview ready for your stylist
                                </p>
                                <p className="text-[11px] text-muted">
                                  Stored privately with expiring signed access for authorised staff only.
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <label
                                    htmlFor="hairstyle-photo-input"
                                    className="cursor-pointer rounded-full border border-hairline px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
                                  >
                                    Change Photo
                                  </label>
                                  <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Remove Photo
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {uploadError && (
                          <motion.p
                            initial={prefersReduced ? false : { x: 0 }}
                            animate={
                              prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }
                            }
                            transition={{ duration: 0.36 }}
                            className="mt-2 text-xs font-medium text-red-700"
                          >
                            {uploadError}
                          </motion.p>
                        )}
                      </div>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>

              {/* Step 4: Date, Time & Optional Specialist */}
              <section className="rounded-2xl border border-hairline bg-white p-6 space-y-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-700">
                    Schedule
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Pick Date, Time &amp; Specialist
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      <Calendar className="inline h-3.5 w-3.5 mr-1 text-gold-700" />
                      Appointment Date (Forward Only)
                    </label>
                    <input
                      type="date"
                      required
                      min={lagosClock?.today ?? undefined}
                      max={lagosClock?.maxDate ?? undefined}
                      value={dateStr}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (lagosClock && val < lagosClock.today) {
                          setDateStr(lagosClock.today);
                          return;
                        }
                        setDateStr(val);
                        if (lagosClock && val === lagosClock.today) {
                          const firstOpen = TIME_SLOTS.find((s) => {
                            const [h, m] = s.split(":").map(Number);
                            return h * 60 + m >= lagosClock.nowMins + 30;
                          });
                          if (firstOpen) setTimeStr(firstOpen);
                        }
                      }}
                      className="mt-1.5 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                    {lagosClock && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[
                          { days: 0, val: lagosClock.today },
                          { days: 1, val: lagosClock.tomorrow },
                          { days: 7, val: lagosClock.nextWeek },
                          { days: 30, val: lagosClock.oneMonth },
                          { days: 60, val: lagosClock.twoMonths },
                        ].map((quick) => {
                          const noTodaySlots =
                            quick.days === 0 &&
                            !TIME_SLOTS.some((s) => {
                              const [h, m] = s.split(":").map(Number);
                              return h * 60 + m >= lagosClock.nowMins + 30;
                            });
                          return (
                            <button
                              key={quick.days}
                              type="button"
                              disabled={noTodaySlots}
                              onClick={() => {
                                setDateStr(quick.val);
                                if (quick.days === 0) {
                                  const firstOpen = TIME_SLOTS.find((s) => {
                                    const [h, m] = s.split(":").map(Number);
                                    return h * 60 + m >= lagosClock.nowMins + 30;
                                  });
                                  if (firstOpen) setTimeStr(firstOpen);
                                }
                              }}
                              className={cn(
                                "rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors disabled:opacity-40",
                                dateStr === quick.val
                                  ? "bg-navy-900 text-gold-400"
                                  : "bg-ivory-100 text-navy-900 hover:border-gold-500"
                              )}
                            >
                              {getSlotLabel(quick.days)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      <UserCheck className="inline h-3.5 w-3.5 mr-1 text-gold-700" />
                      Preferred Specialist (Optional)
                    </label>
                    <select
                      value={assignedStaffId}
                      onChange={(e) => setAssignedStaffId(e.target.value)}
                      className="mt-1.5 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    >
                      <option value="">First Available Specialist</option>
                      {matchingStaff.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} ({st.roleLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-navy-900 mb-2">
                    <Clock className="inline h-3.5 w-3.5 mr-1 text-gold-700" />
                    Preferred Slot (West Africa Time)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const disabledPast = isSlotPastToday(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={disabledPast}
                          onClick={() => setTimeStr(slot)}
                          className={cn(
                            "rounded-[10px] border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-35 disabled:line-through",
                            timeStr === slot && !disabledPast
                              ? "border-navy-900 bg-navy-900 text-white"
                              : "border-hairline bg-ivory-50 text-navy-900 hover:border-gold-500"
                          )}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>

            {/* Right 5 Columns: Summary & Customer Details */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-hairline bg-white p-6 shadow-sm space-y-5">
                <div className="border-b border-hairline pb-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-700">
                    Booking Summary
                  </p>
                  {selectedService ? (
                    <div className="mt-2 space-y-1">
                      <p className="font-serif text-lg font-semibold text-navy-900">
                        {selectedService.name}
                      </p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted">
                          {dateStr} at {timeStr} WAT ·{" "}
                          {selectedService.durationMinutes ?? 45}m
                        </span>
                        <span className="font-bold text-navy-900">
                          {formatNaira(
                            estimatedTotalNgn,
                            selectedService.isFromPrice
                          )}
                        </span>
                      </div>
                      {selectedService.isFromPrice && (
                        <p className="text-[11px] text-gold-700">
                          Starting price. Final price confirmed at consultation.
                        </p>
                      )}
                      {selectedService.requiresConsent &&
                        selectedService.consentNote && (
                          <div className="mt-2 rounded-[10px] bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 flex gap-2">
                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{selectedService.consentNote}</span>
                          </div>
                        )}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-muted">
                      Select a service on the left to preview duration and pricing.
                    </p>
                  )}
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0814 874 1382"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-muted">
                      Automatically checks active Born Elite Club member discount on this phone number.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  {category === "kids" && (
                    <div className="rounded-[10px] border border-gold-500/40 bg-ivory-50 p-3.5 space-y-3">
                      <p className="text-xs font-semibold text-navy-900">
                        Parent / Guardian Details (NDPA 2023 Kids Requirement) *
                      </p>
                      <input
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Parent or guardian full name"
                        className="w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="tel"
                        required
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value)}
                        placeholder="Guardian phone number"
                        className="w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-navy-900">
                      Additional Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any preference or timing note"
                      className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5 rounded border-hairline accent-navy-900"
                    />
                    <span>
                      I consent to Born Elite using my details to schedule this appointment and send 30-min &amp; 15-min reminders per our{" "}
                      <Link href="/privacy" className="underline text-navy-900">
                        NDPA 2023 Privacy Notice
                      </Link>
                      .
                    </span>
                  </label>
                </div>

                {submitError && (
                  <motion.div
                    key={errorSeq}
                    initial={prefersReduced ? false : { x: 0 }}
                    animate={
                      prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }
                    }
                    transition={{ duration: 0.36 }}
                    className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-xs font-medium text-red-700"
                  >
                    {submitError}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={submitting || uploadingPhoto || !selectedService}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3.5 text-sm font-semibold text-white be-lift hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming Slot...
                    </>
                  ) : (
                    "Confirm Online Booking"
                  )}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
