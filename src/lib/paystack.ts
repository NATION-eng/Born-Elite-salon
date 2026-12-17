import crypto from "node:crypto";
import { ngnToKobo } from "./utils";

const PAYSTACK_BASE = "https://api.paystack.co";

export function getPaystackMode(): "live" | "test" | "sandbox_stub" {
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  if (secret.startsWith("sk_live_")) return "live";
  if (secret.startsWith("sk_test_")) return "test";
  return "sandbox_stub";
}

export interface PaystackInitParams {
  email: string;
  amountNgn: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}

export interface PaystackInitResult {
  mode: "live" | "test" | "sandbox_stub";
  authorizationUrl: string;
  reference: string;
  accessCode: string;
}

export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResult> {
  const mode = getPaystackMode();
  const amountKobo = ngnToKobo(params.amountNgn);
  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (!secret || mode === "sandbox_stub") {
    // Local sandbox simulation: redirects to our local Paystack-style test checkout UI
    // so full payment, failure, retry, and verification flows work without keys yet.
    const url = new URL("/club/checkout-sandbox", params.callbackUrl);
    url.searchParams.set("reference", params.reference);
    url.searchParams.set("amountKobo", String(amountKobo));
    url.searchParams.set("email", params.email);
    return {
      mode: "sandbox_stub",
      authorizationUrl: url.pathname + url.search,
      reference: params.reference,
      accessCode: `SBX-${params.reference}`,
    };
  }

  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: amountKobo,
      currency: "NGN",
      reference: params.reference,
      callback_url: params.callbackUrl,
      channels: ["card", "bank", "bank_transfer", "ussd", "qr"],
      metadata: params.metadata,
    }),
  });

  const payload = (await res.json()) as {
    status: boolean;
    message?: string;
    data?: { authorization_url: string; access_code: string; reference: string };
  };

  if (!res.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Unable to initialize Paystack transaction");
  }

  return {
    mode,
    authorizationUrl: payload.data.authorization_url,
    reference: payload.data.reference,
    accessCode: payload.data.access_code,
  };
}

export interface PaystackVerifiedTx {
  verified: boolean;
  status: string;
  reference: string;
  amountKobo: number;
  currency: string;
  transactionId: string;
  raw?: Record<string, unknown>;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifiedTx> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || getPaystackMode() === "sandbox_stub") {
    return {
      verified: false,
      status: "sandbox_mode",
      reference,
      amountKobo: 0,
      currency: "NGN",
      transactionId: "",
    };
  }

  const res = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await res.json()) as {
    status: boolean;
    data?: {
      id?: number | string;
      status?: string;
      reference?: string;
      amount?: number;
      currency?: string;
    };
  };

  if (!res.ok || !payload.status || !payload.data) {
    return {
      verified: false,
      status: "verification_failed",
      reference,
      amountKobo: 0,
      currency: "NGN",
      transactionId: "",
    };
  }

  return {
    verified: payload.data.status === "success",
    status: payload.data.status ?? "unknown",
    reference: payload.data.reference ?? reference,
    amountKobo: Number(payload.data.amount ?? 0),
    currency: String(payload.data.currency ?? "NGN"),
    transactionId: String(payload.data.id ?? ""),
    raw: payload.data as Record<string, unknown>,
  };
}

/**
 * Verifies Paystack webhook `x-paystack-signature` using HMAC-SHA512 against the RAW body string.
 */
export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret =
    process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signatureHeader) {
    return false;
  }
  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
