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
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Feedback
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            Complaints stay private. Positive reviews are shared only if you agree.
          </p>
        </div>

        <FeedbackClient staff={staff} />
      </div>
    </div>
  );
}
