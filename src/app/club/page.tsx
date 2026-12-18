import React from "react";
import { ClubMembershipClient } from "@/components/ClubMembershipClient";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Club Membership",
  description:
    "Join Born Elite Club (Single or Family) with Paystack verified payments and instant digital + printed ID cards.",
};

export default async function ClubPage({
  searchParams,
}: {
  searchParams: Promise<{ verify?: string }>;
}) {
  const params = await searchParams;
  const { clubTiers, settings } = await getPublicBootstrap();

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Born Elite Club
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            Single or family plans with member prices on every visit.
          </p>
        </div>

        <ClubMembershipClient
          tiers={clubTiers}
          personalClipperPriceNgn={settings.personalClipperPriceNgn}
          cardDeliveryFeeNgn={settings.cardDeliveryFeeNgn}
          maxFamilyMembers={settings.maxFamilyMembers}
          verifyRef={params.verify}
        />
      </div>
    </div>
  );
}
