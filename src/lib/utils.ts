import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BRAND } from "./config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(amountNgn: number, isFrom = false): string {
  const formatted = `${BRAND.currencySymbol}${Math.round(amountNgn).toLocaleString("en-NG")}`;
  return isFrom ? `from ${formatted}` : formatted;
}

export function ngnToKobo(amountNgn: number): number {
  if (!Number.isFinite(amountNgn) || amountNgn < 0) {
    throw new Error("Invalid Naira amount");
  }
  return Math.round(amountNgn * 100);
}

/**
 * Normalizes Nigerian phone numbers into E.164 format (+234XXXXXXXXXX)
 * to prevent duplicate referrals/accounts across "0814...", "234814...", "+234814...".
 */
export function normalizeNgPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  if (digits.length === 10) {
    return `+234${digits}`;
  }
  return input.trim();
}

export function isValidNgPhone(input: string): boolean {
  const normalized = normalizeNgPhone(input);
  return /^\+234[789][01]\d{8}$/.test(normalized);
}

/**
 * Escapes CSV cells to prevent spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function csvEscape(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function generateOpaqueRef(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `${prefix}-${token}`;
}

export function formatLagosDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: BRAND.timezone,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatLagosDateTime(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: BRAND.timezone,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppUrl(phoneE164: string, message: string): string {
  const digits = phoneE164.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Returns YYYY-MM-DD in real-life Africa/Lagos time (+ offset days). */
export function getLagosIsoDate(offsetDays = 0): string {
  const base = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BRAND.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(base);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/** Returns current HH:mm in Africa/Lagos time. */
export function getLagosCurrentHourMin(): { hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BRAND.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  return {
    hour: Number(parts.find((p) => p.type === "hour")?.value ?? "0"),
    minute: Number(parts.find((p) => p.type === "minute")?.value ?? "0"),
  };
}
