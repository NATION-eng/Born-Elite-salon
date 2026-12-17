import { NextRequest, NextResponse } from "next/server";
import {
  createStaffSessionCookie,
  getStaffSession,
  STAFF_COOKIE_NAME,
} from "@/lib/auth";
import { INITIAL_STAFF } from "@/lib/store";

// Staging passcode & MFA verification code for RBAC demonstration
const STAGING_STAFF_PASSCODE = "ELITE2026";
const STAGING_MFA_CODE = "123456";

export async function GET() {
  const staff = await getStaffSession();
  if (!staff) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, staff });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      staffId?: string;
      passcode?: string;
      mfaCode?: string;
    };

    const staff = INITIAL_STAFF.find((s) => s.id === body.staffId);
    if (!staff) {
      return NextResponse.json({ error: "Select a valid staff profile." }, { status: 400 });
    }

    if ((body.passcode ?? "").trim().toUpperCase() !== STAGING_STAFF_PASSCODE) {
      return NextResponse.json(
        { error: "Incorrect staff passcode." },
        { status: 401 }
      );
    }

    // PRD Sec 11 & Sec 17: MFA is mandatory for Owner/Admin and Front Desk (payment/report access)
    const requiresMfa =
      staff.role === "owner_admin" || staff.role === "front_desk";
    if (requiresMfa && (body.mfaCode ?? "").trim() !== STAGING_MFA_CODE) {
      return NextResponse.json(
        {
          error:
            "MFA verification code required for Owner/Admin and Front Desk accounts.",
        },
        { status: 401 }
      );
    }

    const cookie = createStaffSessionCookie(staff.id);
    const res = NextResponse.json({ ok: true, staff });
    res.cookies.set(cookie.name, cookie.value, cookie.options);
    return res;
  } catch {
    return NextResponse.json({ error: "Staff sign-in error." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STAFF_COOKIE_NAME);
  return res;
}
