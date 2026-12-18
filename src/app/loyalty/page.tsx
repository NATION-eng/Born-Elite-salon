import React from "react";
import { LoyaltyClient } from "@/components/LoyaltyClient";
import { getPublicBootstrap, verifyInHouseLoyaltyQr } from "@/lib/store";
import { getLagosIsoDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Loyalty & Referrals",
  description:
    "Scan the in-house Born Elite QR after your visit to track stamps, unlock 5th visit rewards, and refer friends.",
};

export default async function LoyaltyPage({
  searchParams,
}: {
  searchParams: Promise<{ qr?: string }>;
}) {
  const params = await searchParams;
  const { settings } = await getPublicBootstrap();
  const initialQrCheck = params.qr?.trim()
    ? await verifyInHouseLoyaltyQr(params.qr)
    : null;

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Loyalty &amp; Referrals
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            Walk-in rewards and 5-friend referrals. Scan the in-house salon QR after your visit.
          </p>
        </div>

        <LoyaltyClient
          electronicLoyaltyEnabled={settings.electronicLoyaltyEnabled}
          defaultDate={getLagosIsoDate(0)}
          initialQr={params.qr}
          initialVerifiedToken={
            initialQrCheck?.valid ? initialQrCheck.token : undefined
          }
          initialQrError={
            initialQrCheck && !initialQrCheck.valid
              ? initialQrCheck.error
              : undefined
          }
        />
      </div>
    </div>
  );
}
