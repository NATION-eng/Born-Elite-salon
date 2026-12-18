import { NextRequest, NextResponse } from "next/server";
import {
  createStaffSessionCookie,
  getStaffSession,
  hashPasswordScrypt,
  STAFF_COOKIE_NAME,
  verifyPasswordScrypt,
} from "@/lib/auth";
import { INITIAL_STAFF } from "@/lib/store";

// Default scrypt hash fallback for staging only (override with ADMIN_PASSWORD_HASH or ADMIN_PASSWORD in Vercel env)
const FALLBACK_OWNER_HASH =
  "be_owner_2026_v1:707c5d68bfb56734becde965e1b34e35599ed909cff17ff50ba13f706d102e12533364269633e73b216626cf224f537474183769b1dc4de370608620017dc6f8";

function matchStaffIdFromPassword(inputPassword: string): string | null {
  const candidate = inputPassword.trim();
  if (!candidate) return null;

  // Owner / Admin encrypted password check
  const ownerHashEnv = process.env.ADMIN_PASSWORD_HASH?.trim();
  const ownerPlainEnv = process.env.ADMIN_PASSWORD?.trim();
  if (ownerHashEnv && verifyPasswordScrypt(candidate, ownerHashEnv)) {
    return "staff-owner";
  }
  if (
    ownerPlainEnv &&
    verifyPasswordScrypt(candidate, hashPasswordScrypt(ownerPlainEnv, "be_env_owner"))
  ) {
    return "staff-owner";
  }
  if (!ownerHashEnv && !ownerPlainEnv && verifyPasswordScrypt(candidate, FALLBACK_OWNER_HASH)) {
    return "staff-owner";
  }

  // Optional separate Front Desk password via env
  const deskPass = process.env.FRONT_DESK_PASSWORD?.trim();
  if (
    deskPass &&
    verifyPasswordScrypt(candidate, hashPasswordScrypt(deskPass, "be_env_desk"))
  ) {
    return "staff-desk";
  }

  return null;
}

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
      password?: string;
      passcode?: string;
    };

    const entered = body.password ?? body.passcode ?? "";
    const staffId = matchStaffIdFromPassword(entered);
    if (!staffId) {
      return NextResponse.json(
        { error: "Incorrect password." },
        { status: 401 }
      );
    }

    const staff = INITIAL_STAFF.find((s) => s.id === staffId);
    if (!staff) {
      return NextResponse.json({ error: "Account not found." }, { status: 401 });
    }

    const cookie = createStaffSessionCookie(staff.id);
    const res = NextResponse.json({ ok: true, staff });
    res.cookies.set(cookie.name, cookie.value, cookie.options);
    return res;
  } catch {
    return NextResponse.json({ error: "Sign-in failed." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STAFF_COOKIE_NAME);
  return res;
}
