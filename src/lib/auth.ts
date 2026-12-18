import crypto from "node:crypto";
import { cookies } from "next/headers";
import { INITIAL_STAFF, type StaffProfile } from "./types";
import { normalizeNgPhone } from "./utils";

const STAFF_COOKIE = "be_staff_session";
const CUSTOMER_COOKIE = "be_customer_session";

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.PAYSTACK_SECRET_KEY ||
    "born-elite-dev-session-secret-change-in-prod"
  );
}

/** Computes a short uppercase HMAC-SHA256 integrity tag (impossible to forge without server secret). */
export function computeShortHmacTag(value: string, length = 4): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("hex")
    .slice(0, length)
    .toUpperCase();
}

export function hashPasswordScrypt(password: string, salt?: string): string {
  const s = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createEmailOtpToken(email: string, code: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    codeHash: computeShortHmacTag(`${email.trim().toLowerCase()}:${code}`, 16),
    exp: Date.now() + 10 * 60_000,
  });
  return signToken(payload);
}

export function verifyEmailOtpToken(token: string | undefined, email: string, code: string): boolean {
  const raw = verifyToken(token);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as { email: string; codeHash: string; exp: number };
    if (Date.now() > parsed.exp) return false;
    const normalizedEmail = email.trim().toLowerCase();
    if (parsed.email !== normalizedEmail) return false;
    const expected = computeShortHmacTag(`${normalizedEmail}:${code.trim()}`, 16);
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(parsed.codeHash, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function getInHouseSalonQrToken(nonce: string): string {
  const sig = computeShortHmacTag(`BORN-ELITE-SALON-CHECKIN:${nonce}`, 12);
  return `BELQ-${nonce}-${sig}`;
}

export function verifyInHouseSalonQrToken(token: string, activeNonce: string): boolean {
  const cleaned = token.trim().toUpperCase();
  const expected = getInHouseSalonQrToken(activeNonce).toUpperCase();
  const a = Buffer.from(cleaned, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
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

export async function getCustomerSession(): Promise<{
  phoneE164?: string;
  email?: string;
} | null> {
  const store = await cookies();
  const raw = store.get(CUSTOMER_COOKIE)?.value;
  const verified = verifyToken(raw);
  if (!verified) return null;
  try {
    const parsed = JSON.parse(verified) as {
      phoneE164?: string;
      email?: string;
      exp: number;
    };
    if (Date.now() > parsed.exp) return null;
    if (!parsed.phoneE164 && !parsed.email) return null;
    return {
      phoneE164: parsed.phoneE164,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

export async function getCustomerSessionPhone(): Promise<string | null> {
  const session = await getCustomerSession();
  return session?.phoneE164 ?? null;
}

export function createCustomerSessionCookie(input: {
  phone?: string;
  email?: string;
}): {
  name: string;
  value: string;
  options: { httpOnly: boolean; sameSite: "lax"; path: string; maxAge: number };
} {
  const phoneE164 = input.phone?.trim() ? normalizeNgPhone(input.phone) : undefined;
  const email = input.email?.trim() ? input.email.trim().toLowerCase() : undefined;
  const payload = JSON.stringify({
    phoneE164,
    email,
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
