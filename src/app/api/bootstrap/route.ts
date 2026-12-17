import { NextResponse } from "next/server";
import { getPublicBootstrap } from "@/lib/store";

export async function GET() {
  try {
    const data = await getPublicBootstrap();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load salon data" },
      { status: 500 }
    );
  }
}
