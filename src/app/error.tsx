"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] bg-ivory-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full rounded-2xl border border-hairline bg-white p-8 text-center shadow-sm space-y-4">
        <AlertTriangle className="mx-auto h-9 w-9 text-gold-700" />
        <h2 className="font-serif text-2xl font-semibold text-navy-900">
          Something Went Wrong
        </h2>
        <p className="text-xs text-muted leading-relaxed">
          {error.message || "An unexpected error occurred while loading this page."}
          {error.digest ? ` (Ref: ${error.digest})` : ""}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <RotateCcw className="h-3.5 w-3.5 text-gold-400" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-full border border-hairline px-5 py-2.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
