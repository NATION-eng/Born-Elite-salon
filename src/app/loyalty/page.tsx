import React from "react";
import { LoyaltyClient } from "@/components/LoyaltyClient";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Loyalty & Referrals",
  description:
    "Walk-in loyalty rewards (4 visits -> half price, 4 more -> free service) and 5-friend referral tracking.",
};

export default async function LoyaltyPage() {
  const { settings } = await getPublicBootstrap();

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Walk-In Customers Only
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
            Born Elite Loyalty &amp; Referrals
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Every qualifying paid visit—male grooming, female hair &amp; braiding, nails, lashes, or spa—counts equally toward half-price and free service rewards.
          </p>
        </div>

        <LoyaltyClient
          electronicLoyaltyEnabled={settings.electronicLoyaltyEnabled}
        />
      </div>
    </div>
  );
}
