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
    <div className="w-full max-w-[300px] rounded-[16px] bg-white p-3.5 text-navy-900 shadow-2xl border border-hairline">
      <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-navy-900">
        <Image
          src="/images/spotlight-care.jpg"
          alt="Born Elite hair care oil"
          fill
          sizes="270px"
          className="object-cover"
        />
        <Link
          href="/#services"
          className="absolute left-2.5 top-2.5 rounded-full bg-navy-900/95 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-400 hover:bg-navy-900"
        >
          Product
        </Link>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 px-0.5">
        <div>
          <p className="text-[15px] font-bold text-navy-900 leading-tight">
            {item.name}
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-gold-700">
            {formatNaira(item.priceNgn)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${item.name} to bag`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white be-lift hover:bg-navy-800"
        >
          {added ? (
            <Check className="h-5 w-5 text-gold-400" />
          ) : (
            <Plus className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
}
