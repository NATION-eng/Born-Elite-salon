import React from "react";
import type { BookingCategory } from "@/lib/catalogue";
import { getPublicBootstrap } from "@/lib/store";
import { BookingFlowClient } from "@/components/BookingFlowClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Book Appointment",
  description:
    "Book ahead online across Male, Female, Kids, and Spa & Body categories with female hairstyle photo prep.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; serviceId?: string }>;
}) {
  const params = await searchParams;
  const { catalogue, staff } = await getPublicBootstrap();
  const services = catalogue.filter((item) => item.type === "service");

  const validCats: BookingCategory[] = ["male", "female", "kids", "spa"];
  const initialCategory = validCats.includes(params.category as BookingCategory)
    ? (params.category as BookingCategory)
    : undefined;

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Online Advance Booking
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
            Reserve Your Slot — Walk Straight In
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Select Male, Female, Kids, or Spa &amp; Body, pick any service from our menu, and attach hairstyle inspiration photos for stylist prep where needed.
          </p>
        </div>

        <BookingFlowClient
          services={services}
          bookableStaff={staff}
          initialCategory={initialCategory}
          initialServiceId={params.serviceId}
        />
      </div>
    </div>
  );
}
