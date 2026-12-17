import React from "react";
import { FeedbackClient } from "@/components/FeedbackClient";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Complaints & Feedback",
  description:
    "Lodge a private salon complaint or share a positive remark with Born Elite management.",
};

export default async function FeedbackPage() {
  const { staff } = await getPublicBootstrap();

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Service Quality &amp; Care
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
            Customer Complaints &amp; Positive Remarks
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Help us maintain top-tier service for every client. Complaints stay private with management; compliments may be shared only with your explicit permission.
          </p>
        </div>

        <FeedbackClient staff={staff} />
      </div>
    </div>
  );
}
