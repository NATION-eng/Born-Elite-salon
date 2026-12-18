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
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Loyalty &amp; Referrals
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            For walk-in clients. 5th visit is half price. Refer 5 friends for a free service.
          </p>
        </div>

        <LoyaltyClient
          electronicLoyaltyEnabled={settings.electronicLoyaltyEnabled}
        />
      </div>
    </div>
  );
}
