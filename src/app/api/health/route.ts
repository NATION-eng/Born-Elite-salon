import { NextResponse } from "next/server";
import { getDataBackendInfo } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "Born Elite Unisex Salon & Spa",
    timestamp: new Date().toISOString(),
    backend: getDataBackendInfo(),
  });
}
