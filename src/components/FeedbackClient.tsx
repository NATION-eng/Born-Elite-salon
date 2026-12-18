"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useHydratedReducedMotion } from "./motion/useHydratedReducedMotion";
import {
  Loader2,
  MessageSquareWarning,
  Shield,
  Star,
} from "lucide-react";
import { CelebrationCheck } from "@/components/motion/GlassPrimitives";
import { DURATION, EASE_GLASS, SHAKE_KEYFRAMES } from "@/lib/motion";
import type { FeedbackRecord, StaffProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "Haircut / Service Quality",
  "Braiding / Nails / Lashes / Spa Quality",
  "Staff Attitude",
  "Waiting Time",
  "Price / Billing",
  "Cleanliness & Hygiene",
  "Booking / Club / Loyalty / Gift-Card Issue",
  "Other",
];

export function FeedbackClient({ staff }: { staff: StaffProfile[] }) {
  const prefersReduced = useHydratedReducedMotion();
  const [type, setType] = useState<"complaint" | "positive_remark">("complaint");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [namedStaffId, setNamedStaffId] = useState("");
  const [message, setMessage] = useState("");
  const [testimonialConsent, setTestimonialConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<FeedbackRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          isAnonymous,
          customerName,
          customerContact,
          serviceName,
          visitDate,
          rating,
          category,
          namedStaffId: namedStaffId || undefined,
          message,
          testimonialConsent:
            type === "positive_remark" ? testimonialConsent : false,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        item?: FeedbackRecord;
      };
      if (!res.ok || !data.ok || !data.item) {
        throw new Error(data.error ?? "Submission failed.");
      }
      setCreated(data.item);
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
        className="mx-auto max-w-xl rounded-2xl border border-hairline bg-white p-8 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <CelebrationCheck />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-700">
              Acknowledgement Logged
            </p>
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              Thank You — Record Received
            </h2>
          </div>
        </div>

        <div className="mt-6 rounded-[10px] bg-navy-900 p-5 text-white space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/70">Reference Number</span>
            <span className="font-mono font-bold text-gold-400">
              {created.referenceCode}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/70">Status</span>
            <span className="uppercase font-semibold">{created.status}</span>
          </div>
          {created.namedStaffName && (
            <p className="text-xs text-white/75 pt-2 border-t border-white/15">
              Named-staff privacy firewall active: {created.namedStaffName} cannot view, edit, assign, delete, or close this record.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCreated(null)}
          className="mt-6 rounded-full bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
        >
          Submit Another Entry
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-8 lg:grid-cols-12 rounded-2xl border border-hairline bg-white p-6 sm:p-8"
    >
      <div className="lg:col-span-8 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setType("complaint")}
            className={cn(
              "rounded-[10px] border px-4 py-3 text-sm font-semibold",
              type === "complaint"
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-hairline bg-ivory-50 text-navy-900"
            )}
          >
            Lodge a Complaint
          </button>
          <button
            type="button"
            onClick={() => setType("positive_remark")}
            className={cn(
              "rounded-[10px] border px-4 py-3 text-sm font-semibold",
              type === "positive_remark"
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-hairline bg-ivory-50 text-navy-900"
            )}
          >
            Leave Positive Remark
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-navy-900 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="accent-navy-900"
          />
          Submit anonymously (hide my name from internal staff view where preferred)
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          {!isAnonymous && (
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Your Name *
              </label>
              <input
                type="text"
                required={!isAnonymous}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div className={isAnonymous ? "sm:col-span-2" : ""}>
            <label className="block text-xs font-semibold text-navy-900">
              Phone Number or Email (For Management Follow-Up) *
            </label>
            <input
              type="text"
              required
              value={customerContact}
              onChange={(e) => setCustomerContact(e.target.value)}
              placeholder="0814 874 1382 or email"
              className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-hairline bg-white px-3 py-2.5 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Service Received (Optional)
            </label>
            <input
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g. Ghana Braids"
              className="mt-1 w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Visit Date (Optional)
            </label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-hairline px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 items-center">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              Overall Rating ({rating}/5)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  aria-label={`Rate ${num} stars`}
                  className="p-1"
                >
                  <Star
                    className={cn(
                      "h-6 w-6",
                      num <= rating
                        ? "fill-gold-500 text-gold-500"
                        : "text-hairline"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Staff Member Involved (Optional — Protected Firewall)
            </label>
            <select
              value={namedStaffId}
              onChange={(e) => setNamedStaffId(e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-hairline bg-white px-3 py-2.5 text-xs"
            >
              <option value="">None / General Salon</option>
              {staff.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.roleLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-900">
            Your Message *
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share what happened or tell us who delivered great service..."
            className="mt-1 w-full rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm"
          />
        </div>

        {type === "positive_remark" && (
          <label className="flex items-start gap-2.5 rounded-[10px] bg-ivory-50 border border-hairline p-3.5 text-xs text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={testimonialConsent}
              onChange={(e) => setTestimonialConsent(e.target.checked)}
              className="mt-0.5 accent-navy-900"
            />
            <span>
              I give permission for Born Elite to feature this positive remark publicly as a testimonial (revocable anytime).
            </span>
          </label>
        )}

        {error && (
          <motion.div
            initial={prefersReduced ? false : { x: 0 }}
            animate={prefersReduced ? undefined : { x: SHAKE_KEYFRAMES }}
            transition={{ duration: 0.36 }}
            className="rounded-[10px] bg-red-50 border border-red-200 p-3 text-xs text-red-700"
          >
            {error}
          </motion.div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit {type === "complaint" ? "Private Complaint" : "Positive Remark"}
        </button>
      </div>

      <div className="lg:col-span-4 rounded-2xl bg-navy-900 p-6 text-white space-y-4">
        <div className="flex items-center gap-2 text-gold-400 text-xs font-bold uppercase tracking-widest">
          <Shield className="h-4 w-4" />
          Privacy &amp; Fairness Guarantee
        </div>
        <ul className="space-y-3 text-xs text-white/80 leading-relaxed">
          <li className="flex gap-2">
            <MessageSquareWarning className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
            <span>
              Complaints are private between you and Born Elite management by default and are never published publicly.
            </span>
          </li>
          <li>
            <strong>Named-Staff Firewall:</strong> Any staff member named in a complaint is blocked at database &amp; API level from viewing, editing, deleting, or closing it.
          </li>
          <li>
            <strong>Audit &amp; SLA:</strong> Unresolved complaints automatically flag overdue SLA badges for owner escalation.
          </li>
        </ul>
      </div>
    </form>
  );
}
