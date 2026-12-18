import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createCustomerSessionCookie,
  createEmailOtpToken,
  CUSTOMER_COOKIE_NAME,
  getCustomerSession,
  verifyEmailOtpToken,
} from "@/lib/auth";
import { sendVerificationCodeEmail } from "@/lib/email";
import { getCustomerPortalData } from "@/lib/store";
import { isValidNgPhone, normalizeNgPhone } from "@/lib/utils";

const EMAIL_OTP_COOKIE = "be_email_otp";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const portal = await getCustomerPortalData(session);
  return NextResponse.json({ authenticated: true, ...portal });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      step?: "request_otp" | "verify_otp";
      email?: string;
      phone?: string;
      otpCode?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const phone = (body.phone ?? "").trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (phone && !isValidNgPhone(phone)) {
      return NextResponse.json(
        { error: "Enter a valid Nigerian phone number or leave phone blank." },
        { status: 400 }
      );
    }

    if (body.step === "request_otp") {
      const code = String(crypto.randomInt(100000, 999999));
      const token = createEmailOtpToken(email, code);
      const emailRes = await sendVerificationCodeEmail(email, code);

      const res = NextResponse.json({
        ok: true,
        deliveryMode: emailRes.sent ? "resend_email" : "resend_unconfigured",
        hint: emailRes.sent
          ? `Verification code sent to ${email}.`
          : `Add RESEND_API_KEY in Vercel to send real emails. Test code: ${code}`,
      });
      res.cookies.set(EMAIL_OTP_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      });
      return res;
    }

    if (body.step === "verify_otp") {
      const otpCookie = request.cookies.get(EMAIL_OTP_COOKIE)?.value;
      const valid = verifyEmailOtpToken(otpCookie, email, body.otpCode ?? "");
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid or expired verification code." },
          { status: 401 }
        );
      }

      const normalizedPhone = phone ? normalizeNgPhone(phone) : undefined;
      const sessionCookie = createCustomerSessionCookie({
        email,
        phone: normalizedPhone,
      });
      const portal = await getCustomerPortalData({
        email,
        phoneE164: normalizedPhone,
      });
      const res = NextResponse.json({ ok: true, authenticated: true, ...portal });
      res.cookies.set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.options
      );
      res.cookies.delete(EMAIL_OTP_COOKIE);
      return res;
    }

    return NextResponse.json(
      { error: "Invalid verification step." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign-in failed." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(CUSTOMER_COOKIE_NAME);
  res.cookies.delete(EMAIL_OTP_COOKIE);
  return res;
}
