import React from "react";
import { AdminPortalLoader } from "@/components/AdminPortalLoader";

export const metadata = {
  title: "Staff & Admin Portal",
  description:
    "Manage Born Elite bookings, hairstyle photo previews, till QR scans, club enrolments, loyalty stamps, gift cards, complaints, and prices.",
};

export default function AdminPage() {
  return <AdminPortalLoader />;
}
