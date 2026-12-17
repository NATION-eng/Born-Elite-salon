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
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Born Elite Paid Club
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
            Single &amp; Family Club Membership
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Join a membership tier to unlock reduced rates per visit across barbing, female hair &amp; braiding, manicure/pedicure packages, and spa treatments.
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
