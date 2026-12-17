"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { formatNaira } from "@/lib/utils";

function SandboxContent() {
  const router = useRouter();
  const params = useSearchParams();

  const reference = params.get("reference") ?? "";
  const amountKobo = Number(params.get("amountKobo") ?? 0);
  const email = params.get("email") ?? "";
  const callbackPath = reference.startsWith("PAY-GFT") ? "/gift-cards" : "/club";

  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");

  const triggerOutcome = async (
    outcome: "success" | "failed" | "abandoned"
  ) => {
    setProcessing(true);
    setMessage("");
    try {
      const res = await fetch("/api/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          sandboxOutcome: outcome,
          paidAmountKobo: amountKobo,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (outcome === "success" && res.ok && data.ok) {
        router.push(`${callbackPath}?verify=${encodeURIComponent(reference)}`);
        return;
      }

      setMessage(
        data.error ??
          `Transaction marked as ${outcome}. No membership or gift card was activated.`
      );
      setProcessing(false);
    } catch {
      setMessage("Network error while contacting verification endpoint.");
      setProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-hairline bg-white p-6 sm:p-8 shadow-lg">
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-gold-700">
            Paystack Test Sandbox Mode
          </p>
          <h1 className="font-serif text-xl font-semibold text-navy-900">
            Simulated Paystack Checkout
          </h1>
        </div>
        <ShieldCheck className="h-6 w-6 text-emerald-700" />
      </div>

      <p className="mt-4 text-xs text-muted leading-relaxed">
        No live/test <code className="bg-ivory-100 px-1 rounded">PAYSTACK_SECRET_KEY</code> is set in <code className="bg-ivory-100 px-1 rounded">.env.local</code> yet. Drop in your Paystack keys anytime without code changes. Meanwhile, test every payment outcome below:
      </p>

      <div className="mt-5 rounded-[10px] bg-ivory-50 border border-hairline p-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Reference</span>
          <span className="font-mono font-semibold text-navy-900">
            {reference}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Customer Email</span>
          <span className="font-medium text-navy-900">{email}</span>
        </div>
        <div className="flex justify-between border-t border-hairline pt-2 mt-2">
          <span className="text-muted">Exact Server Amount</span>
          <span className="font-bold text-lg text-navy-900">
            {formatNaira(amountKobo / 100)}
          </span>
        </div>
      </div>

      {message && (
        <div className="mt-4 rounded-[10px] bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          {message}
        </div>
      )}

      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          disabled={processing}
          onClick={() => triggerOutcome("success")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {processing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          Simulate Successful Payment (Card / Transfer)
        </button>

        <button
          type="button"
          disabled={processing}
          onClick={() => triggerOutcome("failed")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
        >
          <XCircle className="h-4 w-4" />
          Simulate Declined / Failed Payment
        </button>

        <button
          type="button"
          disabled={processing}
          onClick={() => router.push(callbackPath)}
          className="w-full py-2 text-xs font-medium text-muted hover:text-navy-900"
        >
          Abandon &amp; Return Without Paying (Retry Safely)
        </button>
      </div>
    </div>
  );
}

export default function PaystackSandboxPage() {
  return (
    <div className="bg-navy-950 min-h-screen py-16 px-4">
      <Suspense fallback={<div className="text-center text-white">Loading sandbox...</div>}>
        <SandboxContent />
      </Suspense>
    </div>
  );
}
