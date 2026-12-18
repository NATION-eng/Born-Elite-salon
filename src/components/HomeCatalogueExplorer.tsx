"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { CategoryMark } from "@/components/BrandMarks";
import { CountUpNumber, LineReveal } from "@/components/motion/GlassPrimitives";
import {
  BOOKING_CATEGORIES,
  type BookingCategory,
  type CatalogueItem,
} from "@/lib/catalogue";
import { DURATION, EASE_CALM, EASE_GLASS } from "@/lib/motion";
import { useCart } from "./CartProvider";
import { cn } from "@/lib/utils";

type TabId = BookingCategory | "product";

interface HomeCatalogueExplorerProps {
  items: CatalogueItem[];
  productOrdersInApp?: boolean;
}

export function HomeCatalogueExplorer({
  items,
  productOrdersInApp = true,
}: HomeCatalogueExplorerProps) {
  const { addItem } = useCart();
  const [activeTab, setActiveTab] = useState<TabId>("male");
  const [search, setSearch] = useState("");
  const [activeSubcategory, setActiveSubcategory] = useState<string>("All");

  const tabCounts = useMemo(() => {
    const counts: Record<TabId, number> = {
      male: 0,
      female: 0,
      kids: 0,
      spa: 0,
      product: 0,
    };
    for (const item of items) {
      if (item.type === "product") {
        counts.product += 1;
      } else {
        const cat = item.category as BookingCategory;
        counts[cat] += 1;
        if (item.sharedIn) {
          for (const extra of item.sharedIn) {
            counts[extra] += 1;
          }
        }
      }
    }
    return counts;
  }, [items]);

  const itemsForTab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (q.length > 0) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.subcategory.toLowerCase().includes(q) ||
          item.prdSection.toLowerCase().includes(q)
        );
      }
      if (activeTab === "product") return item.type === "product";
      return (
        item.type === "service" &&
        (item.category === activeTab ||
          Boolean(item.sharedIn?.includes(activeTab)))
      );
    });
  }, [items, activeTab, search]);

  const subcategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of itemsForTab) set.add(item.subcategory);
    return ["All", ...Array.from(set)];
  }, [itemsForTab]);

  const visibleItems = useMemo(() => {
    if (activeSubcategory === "All" || search.trim().length > 0) {
      return itemsForTab;
    }
    return itemsForTab.filter((i) => i.subcategory === activeSubcategory);
  }, [itemsForTab, activeSubcategory, search]);

  return (
    <section id="services" className="bg-ivory-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-serif text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
              <LineReveal>Prices &amp; Menu</LineReveal>
            </h2>
            <p className="mt-2 text-lg font-medium text-muted">
              Tap any service to book it straight away.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search braids, fade, nails..."
              aria-label="Search services and products"
              className="w-full rounded-full border border-hairline bg-white py-3 pl-11 pr-4 text-[15px] font-semibold text-navy-900 placeholder:text-muted/70 transition-colors focus:border-gold-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Service categories"
          className="mt-8 flex flex-wrap gap-2.5"
        >
          {BOOKING_CATEGORIES.map((cat) => {
            const active = activeTab === cat.id && search.trim().length === 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSearch("");
                  setActiveTab(cat.id);
                  setActiveSubcategory("All");
                }}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-bold transition-colors",
                  active
                    ? "text-white"
                    : "bg-white text-navy-900 border border-hairline hover:border-gold-500"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="be-cat-pill"
                    transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                    className="absolute inset-0 rounded-full bg-navy-900"
                  />
                )}
                <CategoryMark
                  category={cat.id}
                  className={cn(
                    "relative z-10 h-4 w-4",
                    active ? "text-gold-400" : "text-gold-700"
                  )}
                />
                <span className="relative z-10">{cat.label}</span>
                <span
                  className={cn(
                    "relative z-10 rounded-full px-2 py-0.5 text-xs font-extrabold",
                    active
                      ? "bg-gold-500 text-navy-950"
                      : "bg-ivory-100 text-navy-800"
                  )}
                >
                  {tabCounts[cat.id]}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "product" && search.trim().length === 0}
            onClick={() => {
              setSearch("");
              setActiveTab("product");
              setActiveSubcategory("All");
            }}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-bold transition-colors",
              activeTab === "product" && search.trim().length === 0
                ? "text-white"
                : "bg-white text-navy-900 border border-hairline hover:border-gold-500"
            )}
          >
            {activeTab === "product" && search.trim().length === 0 && (
              <motion.span
                layoutId="be-cat-pill"
                transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                className="absolute inset-0 rounded-full bg-navy-900"
              />
            )}
            <span className="relative z-10">Products</span>
            <span
              className={cn(
                "relative z-10 rounded-full px-2 py-0.5 text-xs font-extrabold",
                activeTab === "product" && search.trim().length === 0
                  ? "bg-gold-500 text-navy-950"
                  : "bg-ivory-100 text-navy-800"
              )}
            >
              {tabCounts.product}
            </span>
          </button>
        </div>

        {/* Subcategory Filter Bar */}
        {search.trim().length === 0 && subcategories.length > 2 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubcategory(sub)}
                className={cn(
                  "rounded-[10px] px-3.5 py-2 text-sm font-bold transition-colors",
                  activeSubcategory === sub
                    ? "bg-navy-900 text-gold-400"
                    : "text-muted hover:text-navy-900 bg-transparent border border-hairline"
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Open Hairline Price Ledger (no boxes inside boxes) */}
        {visibleItems.length === 0 ? (
          <div className="mt-10 border-y border-hairline py-12 text-center">
            <p className="font-serif text-2xl font-extrabold text-navy-900">
              No results found
            </p>
            <p className="mt-1 text-base font-medium text-muted">
              Try another word or clear your search.
            </p>
          </div>
        ) : (
          <motion.div
            key={`${activeTab}:${activeSubcategory}:${search.trim() ? "q" : "all"}`}
            initial={{ opacity: 0.6, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_CALM }}
            className="mt-8 grid gap-x-10 md:grid-cols-2 border-t border-hairline"
          >
            {visibleItems.map((item) => {
              const targetCategory =
                item.type === "service"
                  ? activeTab !== "product" &&
                    (item.category === activeTab ||
                      item.sharedIn?.includes(activeTab))
                    ? activeTab
                    : item.category
                  : "female";

              if (item.type === "product") {
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 border-b border-hairline py-4"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-bold text-navy-900 leading-snug">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-muted">
                        {item.subcategory}
                        {item.ageRestricted18Plus ? " | 18+ only" : ""}
                        {item.priceUnit ? ` | ${item.priceUnit}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-base font-extrabold text-navy-900">
                        <CountUpNumber
                          value={item.priceNgn}
                          prefix="₦"
                          durationMs={550}
                        />
                      </span>
                      {productOrdersInApp ? (
                        <button
                          type="button"
                          onClick={() => addItem(item)}
                          className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-3.5 py-2 text-xs font-extrabold text-white be-lift hover:bg-navy-800"
                        >
                          <Plus className="h-3.5 w-3.5 text-gold-400" />
                          Add
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-muted">
                          In salon
                        </span>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={`/book?category=${targetCategory}&serviceId=${item.id}`}
                  className="group flex items-center justify-between gap-4 border-b border-hairline py-4 transition-colors hover:border-gold-500"
                >
                  <div className="min-w-0">
                    <p className="text-base font-bold text-navy-900 leading-snug group-hover:text-gold-700 transition-colors">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-muted">
                      {item.subcategory} | {item.durationMinutes ?? 45}m
                      {item.isAddOn ? " | Add-on" : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-base font-extrabold text-navy-900 whitespace-nowrap">
                      {item.isFromPrice ? "From " : ""}
                      <CountUpNumber
                        value={item.priceNgn}
                        prefix="₦"
                        durationMs={550}
                      />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-gold-700 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
