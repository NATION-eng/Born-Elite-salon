import React from "react";
import { HomeShowcaseSections } from "@/components/HomeShowcaseSections";
import { getPublicBootstrap } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { catalogue, clubTiers, testimonials } = await getPublicBootstrap();

  const spotlightProduct =
    catalogue.find((c) => c.id === "pr-09") ?? catalogue[catalogue.length - 1];

  return (
    <HomeShowcaseSections
      spotlightProduct={spotlightProduct}
      clubTiers={clubTiers}
      testimonials={testimonials}
    />
  );
}
