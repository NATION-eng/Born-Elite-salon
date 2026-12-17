import { NextRequest, NextResponse } from "next/server";
import {
  createCustomerSessionCookie,
  CUSTOMER_COOKIE_NAME,
  getCustomerSessionPhone,
} from "@/lib/auth";
import { getCustomerPortalData } from "@/lib/store";
import { isValidNgPhone } from "@/lib/utils";

// Dev staging OTP demo code (when SMS/WhatsApp provider vendor D-14 is not yet wired)
const STAGING_DEMO_OTP = "246810";

export async function GET() {
  const phoneE164 = await getCustomerSessionPhone();
  if (!phoneE164) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const portal = await getCustomerPortalData(phoneE164);
  return NextResponse.json({ authenticated: true, ...portal });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      step?: "request_otp" | "verify_otp";
      phone?: string;
      otpCode?: string;
    };

    const phone = body.phone ?? "";
    if (!isValidNgPhone(phone)) {
      return NextResponse.json(
        { error: "Enter a valid Nigerian phone number (e.g. 0814 874 1382)." },
        { status: 400 }
      );
    }

    if (body.step === "request_otp") {
      // Production swaps in Supabase Auth / Termii / Meta WhatsApp OTP delivery
      return NextResponse.json({
        ok: true,
        deliveryMode: "staging_otp_preview",
        stagingHint: `Staging OTP preview active (no live SMS vendor yet — D-14). Use code ${STAGING_DEMO_OTP}.`,
      });
    }

    if (body.step === "verify_otp") {
      if ((body.otpCode ?? "").trim() !== STAGING_DEMO_OTP) {
        return NextResponse.json(
          { error: "Invalid OTP code. Check the staging code and try again." },
          { status: 401 }
        );
      }
      const cookie = createCustomerSessionCookie(phone);
      const portal = await getCustomerPortalData(phone);
      const res = NextResponse.json({ ok: true, authenticated: true, ...portal });
      res.cookies.set(cookie.name, cookie.value, cookie.options);
      return res;
    }

    return NextResponse.json({ error: "Invalid authentication step." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(CUSTOMER_COOKIE_NAME);
  return res;
}
