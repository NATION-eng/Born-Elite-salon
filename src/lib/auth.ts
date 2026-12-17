import crypto from "node:crypto";
import { cookies } from "next/headers";
import { INITIAL_STAFF, type StaffProfile } from "./store";
import { normalizeNgPhone } from "./utils";

const STAFF_COOKIE = "be_staff_session";
const CUSTOMER_COOKIE = "be_customer_session";

function getSessionSecret(): string {
  return (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.PAYSTACK_SECRET_KEY ||
    "born-elite-dev-session-secret-change-in-prod"
  );
}

function signToken(payload: string): string {
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${Buffer.from(payload, "utf8").toString("base64url")}.${hmac}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  let payload = "";
  try {
    payload = Buffer.from(b64, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return payload;
}

export async function getStaffSession(): Promise<StaffProfile | null> {
  const store = await cookies();
  const raw = store.get(STAFF_COOKIE)?.value;
  const verified = verifyToken(raw);
  if (!verified) return null;
  try {
    const parsed = JSON.parse(verified) as { staffId: string; exp: number };
    if (Date.now() > parsed.exp) return null;
    return INITIAL_STAFF.find((s) => s.id === parsed.staffId) ?? null;
  } catch {
    return null;
  }
}

export function createStaffSessionCookie(staffId: string): {
  name: string;
  value: string;
  options: { httpOnly: boolean; sameSite: "lax"; path: string; maxAge: number };
} {
  const payload = JSON.stringify({
    staffId,
    exp: Date.now() + 8 * 3600 * 1000, // 8h session
  });
  return {
    name: STAFF_COOKIE,
    value: signToken(payload),
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 8 * 3600,
    },
  };
}

export async function getCustomerSessionPhone(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(CUSTOMER_COOKIE)?.value;
  const verified = verifyToken(raw);
  if (!verified) return null;
  try {
    const parsed = JSON.parse(verified) as { phoneE164: string; exp: number };
    if (Date.now() > parsed.exp) return null;
    return parsed.phoneE164;
  } catch {
    return null;
  }
}

export function createCustomerSessionCookie(phone: string): {
  name: string;
  value: string;
  options: { httpOnly: boolean; sameSite: "lax"; path: string; maxAge: number };
} {
  const phoneE164 = normalizeNgPhone(phone);
  const payload = JSON.stringify({
    phoneE164,
    exp: Date.now() + 24 * 3600 * 1000,
  });
  return {
    name: CUSTOMER_COOKIE,
    value: signToken(payload),
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 3600,
    },
  };
}

export const STAFF_COOKIE_NAME = STAFF_COOKIE;
export const CUSTOMER_COOKIE_NAME = CUSTOMER_COOKIE;
