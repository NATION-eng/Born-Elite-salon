"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  CountUpNumber,
  LineReveal,
} from "@/components/motion/GlassPrimitives";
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
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Complete Service &amp; Price Menu
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
              <LineReveal>Select Any Service to Book Immediately</LineReveal>
            </h2>
            <p className="mt-3 text-sm text-muted sm:text-base">
              Browse male grooming, female hair and braiding, kids care, spa &amp; body treatments, and salon products. Clicking any service pre-fills your booking with that exact service and Naira price.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search braids, shave, acrylic, massage..."
              aria-label="Search services and products"
              className="w-full rounded-full border border-hairline bg-white py-3 pl-10 pr-4 text-sm text-navy-900 placeholder:text-muted/70 transition-colors focus:border-gold-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Pills with smooth shared `layoutId` pill slide */}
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
                  "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "bg-white text-navy-900 border border-hairline hover:border-gold-500"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="be-cat-pill"
                    transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                    className="absolute inset-0 rounded-full bg-navy-900 shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
                <span
                  className={cn(
                    "relative z-10 rounded-full px-2 py-0.5 text-[11px]",
                    active
                      ? "bg-gold-500 text-navy-950 font-bold"
                      : "bg-ivory-100 text-muted"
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
              "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
              activeTab === "product" && search.trim().length === 0
                ? "text-white"
                : "bg-white text-navy-900 border border-hairline hover:border-gold-500"
            )}
          >
            {activeTab === "product" && search.trim().length === 0 && (
              <motion.span
                layoutId="be-cat-pill"
                transition={{ duration: DURATION.portalStep, ease: EASE_GLASS }}
                className="absolute inset-0 rounded-full bg-navy-900 shadow-sm"
              />
            )}
            <span className="relative z-10">Salon Products</span>
            <span
              className={cn(
                "relative z-10 rounded-full px-2 py-0.5 text-[11px]",
                activeTab === "product" && search.trim().length === 0
                  ? "bg-gold-500 text-navy-950 font-bold"
                  : "bg-ivory-100 text-muted"
              )}
            >
              {tabCounts.product}
            </span>
          </button>
        </div>

        {/* Subcategory filter bar */}
        {search.trim().length === 0 && subcategories.length > 2 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubcategory(sub)}
                className={cn(
                  "rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors",
                  activeSubcategory === sub
                    ? "bg-navy-800 text-gold-400"
                    : "bg-white text-muted border border-hairline hover:text-navy-900"
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Catalogue Grid */}
        {visibleItems.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-hairline bg-white p-10 text-center">
            <p className="font-serif text-lg font-semibold text-navy-900">
              No matching services found
            </p>
            <p className="mt-1 text-sm text-muted">
              Try another keyword or clear your search to view all 166 Born Elite services and products.
            </p>
          </div>
        ) : (
          <motion.div
            key={`${activeTab}:${activeSubcategory}:${search.trim() ? "q" : "all"}`}
            initial={{ opacity: 0.6, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE_CALM }}
            className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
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
                    className="flex flex-col justify-between rounded-2xl border border-hairline bg-white p-4 be-lift hover:border-gold-500"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-gold-700">
                        <span>{item.subcategory}</span>
                        {item.ageRestricted18Plus && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                            <ShieldAlert className="h-3 w-3" /> 18+ Only
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-navy-900 leading-snug">
                        {item.name}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-hairline/70">
                      <div>
                        <span className="text-base font-bold text-navy-900">
                          <CountUpNumber
                            value={item.priceNgn}
                            prefix="₦"
                            durationMs={600}
                          />
                        </span>
                        {item.priceUnit && (
                          <span className="ml-1 text-xs text-muted">
                            {item.priceUnit}
                          </span>
                        )}
                      </div>
                      {productOrdersInApp ? (
                        <button
                          type="button"
                          onClick={() => addItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white be-lift hover:bg-navy-800"
                        >
                          <Plus className="h-3.5 w-3.5 text-gold-400" />
                          Add to Bag
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-muted">
                          In-Salon Only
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
                  className="group flex flex-col justify-between rounded-2xl border border-hairline bg-white p-4 be-lift hover:border-gold-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-gold-700">
                      <span>{item.subcategory}</span>
                      <span className="inline-flex items-center gap-1 text-muted font-normal normal-case">
                        <Clock className="h-3 w-3" />
                        {item.durationMinutes ?? 45}m
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-navy-900 leading-snug group-hover:text-navy-700">
                      {item.name}
                    </h3>
                    {(item.isHairService || item.requiresConsent || item.isAddOn) && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.isHairService && item.category === "female" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-ivory-100 px-2 py-0.5 text-[10px] font-medium text-navy-800">
                            <Sparkles className="h-2.5 w-2.5 text-gold-700" />
                            Style &amp; photo notes supported
                          </span>
                        )}
                        {item.requiresConsent && (
                          <span className="rounded-full bg-ivory-100 px-2 py-0.5 text-[10px] font-medium text-navy-800">
                            Consent / Intake check
                          </span>
                        )}
                        {item.isAddOn && (
                          <span className="rounded-full bg-ivory-100 px-2 py-0.5 text-[10px] font-medium text-navy-800">
                            Add-on option
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-hairline/70">
                    <span className="text-base font-bold text-navy-900">
                      {item.isFromPrice ? "from " : ""}
                      <CountUpNumber
                        value={item.priceNgn}
                        prefix="₦"
                        durationMs={600}
                      />
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:text-gold-700">
                      Book Service
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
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
