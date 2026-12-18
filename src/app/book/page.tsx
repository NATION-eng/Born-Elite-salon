import React from "react";
import type { BookingCategory } from "@/lib/catalogue";
import { getPublicBootstrap } from "@/lib/store";
import { getLagosCurrentHourMin, getLagosIsoDate } from "@/lib/utils";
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

  const { hour, minute } = getLagosCurrentHourMin();
  const initialClock = {
    today: getLagosIsoDate(0),
    tomorrow: getLagosIsoDate(1),
    nextWeek: getLagosIsoDate(7),
    oneMonth: getLagosIsoDate(30),
    twoMonths: getLagosIsoDate(60),
    maxDate: getLagosIsoDate(90),
    nowMins: hour * 60 + minute,
  };

  return (
    <div className="bg-ivory-50 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="font-serif text-4xl font-extrabold text-navy-900 sm:text-5xl">
            Book a slot
          </h1>
          <p className="mt-2 text-lg font-medium text-muted">
            Pick a service, choose a time, and skip the wait.
          </p>
        </div>

        <BookingFlowClient
          services={services}
          bookableStaff={staff}
          initialCategory={initialCategory}
          initialServiceId={params.serviceId}
          initialClock={initialClock}
        />
      </div>
    </div>
  );
}
