"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, Search, Lock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION, EASE_CALM, EASE_GLASS, SHAKE_KEYFRAMES } from "@/lib/motion";
import type { BookingRecord } from "@/lib/types";
import { formatLagosDateTime, formatNaira } from "@/lib/utils";

export default function BookingLookupPage() {
  const [bookingRef, setBookingRef] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Omit<
    BookingRecord,
    "hairstylePhotoPath"
  > | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBooking(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/bookings?ref=${encodeURIComponent(bookingRef)}&phone=${encodeURIComponent(
          phone
        )}`
      );
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        booking?: Omit<BookingRecord, "hairstylePhotoPath">;
      };
      if (!res.ok || !data.ok || !data.booking) {
        throw new Error(data.error ?? "Booking not found.");
      }
      setBooking(data.booking);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not check booking status."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory-50 min-h-screen py-14">
      <div className="mx-auto max-w-xl px-4">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Single Booking Read-Only Lookup
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900">
            Check Your Appointment
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your booking reference and phone number to check one appointment status. To view club cards, loyalty stamps, gift cards, or complaints, sign in with verified OTP on{" "}
            <Link href="/account" className="underline text-navy-900 font-medium">
              My Account
            </Link>
            .
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="rounded-2xl border border-hairline bg-white p-6 space-y-4 shadow-xs"
        >
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Booking Reference *
            </label>
            <input
              type="text"
              required
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              placeholder="BE-BK-XXXXXXXXXXXX"
              className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm font-mono uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Phone Number Used at Booking *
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

          <AnimatePresence>
            {error && (
              <motion.div
                key={error}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0, x: [...SHAKE_KEYFRAMES] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.36, ease: EASE_CALM }}
                role="alert"
                className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-xs text-red-700"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4 text-gold-400" />
            )}
            Look Up Single Booking
          </button>

          <p className="flex items-center gap-1.5 text-[11px] text-muted pt-1">
            <Lock className="h-3.5 w-3.5 text-gold-700 shrink-0" />
            Read-only single-booking scope enforced (C-09). Does not expose member cards or private feedback.
          </p>
        </form>

        <AnimatePresence mode="wait">
          {booking && (
            <motion.div
              key={booking.bookingRef}
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
              className="mt-6 rounded-2xl border border-gold-500/40 bg-white p-6 space-y-3 shadow-xs be-lift"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <span className="font-mono font-bold text-navy-900">
                  {booking.bookingRef}
                </span>
                <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold uppercase text-gold-400">
                  {booking.status}
                </span>
              </div>
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-muted block">Service</span>
                  <strong>{booking.serviceNameSnapshot}</strong>
                </div>
                <div>
                  <span className="text-xs text-muted block">Scheduled Time</span>
                  <strong>{formatLagosDateTime(booking.scheduledStart)}</strong>
                </div>
                <div>
                  <span className="text-xs text-muted block">Rate</span>
                  <strong>
                    {formatNaira(booking.priceChargedNgn, booking.isFromPriceSnapshot)}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-muted block">Specialist</span>
                  <strong>{booking.assignedStaffName ?? "Assigned at Salon"}</strong>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
