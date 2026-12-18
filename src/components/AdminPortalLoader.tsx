"use client";

import dynamic from "next/dynamic";
import { AdminSkeleton } from "./AdminSkeleton";

const AdminDashboardClient = dynamic(
  () => import("./AdminDashboardClient").then((m) => m.AdminDashboardClient),
  {
    ssr: false,
    loading: () => <AdminSkeleton />,
  }
);

export function AdminPortalLoader() {
  return <AdminDashboardClient />;
}
