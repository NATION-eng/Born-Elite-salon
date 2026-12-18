import React from "react";
import { HomeCatalogueExplorer } from "@/components/HomeCatalogueExplorer";
import { HomeShowcaseSections } from "@/components/HomeShowcaseSections";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { catalogue, clubTiers, settings, testimonials } =
    await getPublicBootstrap();

  const spotlightProduct =
    catalogue.find((c) => c.id === "pr-09") ?? catalogue[catalogue.length - 1];

  return (
    <HomeShowcaseSections
      spotlightProduct={spotlightProduct}
      clubTiers={clubTiers}
      testimonials={testimonials}
    >
      <HomeCatalogueExplorer
        items={catalogue}
        productOrdersInApp={settings.productOrdersInApp}
      />
    </HomeShowcaseSections>
  );
}
