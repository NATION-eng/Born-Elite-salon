import React from "react";
import { HomeCatalogueExplorer } from "@/components/HomeCatalogueExplorer";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Prices & Menu",
  description:
    "View Born Elite Unisex Salon & Spa prices for cuts, braids, wigs, kids, nails, lashes, spa and salon products.",
};

export default async function PricesPage() {
  const { catalogue, settings } = await getPublicBootstrap();

  return (
    <div className="bg-ivory-50 min-h-screen py-10">
      <HomeCatalogueExplorer
        items={catalogue}
        productOrdersInApp={settings.productOrdersInApp}
      />
    </div>
  );
}
