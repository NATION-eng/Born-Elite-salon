"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Check } from "lucide-react";
import type { CatalogueItem } from "@/lib/catalogue";
import { useCart } from "./CartProvider";
import { formatNaira } from "@/lib/utils";

export function SpotlightProductCard({ item }: { item: CatalogueItem }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(item);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="w-full max-w-[290px] rounded-2xl bg-white p-3.5 text-navy-900 shadow-2xl border border-hairline/70">
      <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-navy-900">
        <Image
          src="/images/spotlight-care.jpg"
          alt="Born Elite hair care elixir bottle, brushed gold comb, and rolled white towel"
          fill
          sizes="260px"
          className="object-cover"
        />
        <Link
          href="/club"
          className="absolute left-2.5 top-2.5 rounded-full bg-navy-900/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-400 backdrop-blur-xs hover:bg-navy-900"
        >
          Salon Care
        </Link>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <div>
          <p className="text-sm font-semibold text-navy-900 leading-tight">
            {item.name}
          </p>
          <p className="mt-0.5 text-xs font-bold text-gold-700">
            {formatNaira(item.priceNgn)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${item.name} to bag`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white be-lift hover:bg-navy-800"
        >
          {added ? (
            <Check className="h-4 w-4 text-gold-400" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
