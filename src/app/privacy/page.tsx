import React from "react";
import { BRAND } from "@/lib/config";

export const metadata = {
  title: "NDPA 2023 Privacy Notice & Terms",
  description:
    "How Born Elite Unisex Salon & Spa protects client data, uploaded hairstyle photos, payments, and consent under NDPA 2023.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-2xl border border-hairline bg-white p-6 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Nigeria Data Protection Act (NDPA 2023)
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900">
              Privacy Notice, Consent &amp; Service Terms
            </h1>
            <p className="mt-2 text-sm text-muted">
              {BRAND.name} collects and processes personal data solely to deliver salon bookings, memberships, loyalty rewards, gift vouchers, and agreed reminders.
            </p>
          </div>

          <section className="space-y-2 text-sm text-muted leading-relaxed">
            <h2 className="font-serif text-lg font-semibold text-navy-900">
              1. Data Collected &amp; Purpose Limitation
            </h2>
            <p>
              We collect your name, Nigerian phone number, email (where required for receipts), booking details, Paystack payment references (never raw card numbers/CVVs, which are handled exclusively by Paystack), and optional feedback records.
            </p>
          </section>

          <section className="space-y-2 text-sm text-muted leading-relaxed">
            <h2 className="font-serif text-lg font-semibold text-navy-900">
              2. Uploaded Hairstyle Reference Photos
            </h2>
            <p>
              Photos uploaded during hair bookings are automatically stripped of EXIF/GPS camera location metadata, re-encoded safely on our server, stored in a private non-public storage bucket, and displayed to authorised stylists only via short-lived expiring signed URLs.
            </p>
          </section>

          <section className="space-y-2 text-sm text-muted leading-relaxed">
            <h2 className="font-serif text-lg font-semibold text-navy-900">
              3. Kids Bookings, Referrals &amp; Testimonials
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Kids Services &amp; Minor Family Members:</strong> Bookings and family coverage for minors require parent/guardian consent and contact details.
              </li>
              <li>
                <strong>Third-Party Referral Numbers:</strong> Phone numbers logged for referral verification are used strictly to verify paid-visit eligibility and are never used for promotional marketing without that individual&apos;s own consent.
              </li>
              <li>
                <strong>Testimonials &amp; Complaints:</strong> Complaints are private between you and Born Elite management (with a strict named-staff access firewall). Positive remarks are published only with explicit consent, which you may revoke at any time.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-muted leading-relaxed">
            <h2 className="font-serif text-lg font-semibold text-navy-900">
              4. Access, Deletion Requests (DSAR) &amp; Breach Contact
            </h2>
            <p>
              You may request access, correction, testimonial withdrawal, or deletion of your personal records (excluding statutory financial audit ledgers) by contacting{" "}
              <a
                href={`mailto:${BRAND.email}`}
                className="underline text-navy-900 font-medium"
              >
                {BRAND.email}
              </a>{" "}
              or calling/WhatsApping <strong>{BRAND.phoneDisplay}</strong>. Security incidents are assessed within the NDPA 72-hour notification window.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
