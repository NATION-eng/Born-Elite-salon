import React from "react";
import { GiftCardsClient } from "@/components/GiftCardsClient";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gift Cards",
  description:
    "Purchase single-use digital & printable Born Elite gift vouchers for yourself or someone special.",
};

export default async function GiftCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ verify?: string }>;
}) {
  const params = await searchParams;
  const { catalogue } = await getPublicBootstrap();
  const services = catalogue.filter((c) => c.type === "service");

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Gift Cards
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            Buy by amount or service. Valid for 90 days.
          </p>
        </div>

        <GiftCardsClient services={services} verifyRef={params.verify} />
      </div>
    </div>
  );
}
