import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";
import {
  completeVerifiedPayment,
  markPaymentFailedOrAbandoned,
} from "@/lib/store";

export async function POST(request: NextRequest) {
  // Always read RAW body first so HMAC-SHA512 verification matches Paystack's exact payload bytes
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid Paystack webhook signature." },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      id?: string | number;
      event?: string;
      data?: {
        id?: string | number;
        reference?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };

    const eventType = event.event ?? "";
    const data = event.data ?? {};
    const reference = data.reference ?? "";
    const eventId = String(event.id ?? `${eventType}:${reference}`);

    if (eventType === "charge.success" && reference) {
      await completeVerifiedPayment({
        reference,
        paidAmountKobo: Number(data.amount ?? 0),
        currency: String(data.currency ?? "NGN"),
        transactionId: String(data.id ?? ""),
        webhookEventId: eventId,
      });
    } else if (eventType === "charge.failed" && reference) {
      await markPaymentFailedOrAbandoned(reference, "failed");
    } else if (eventType === "refund.processed" && reference) {
      await markPaymentFailedOrAbandoned(reference, "refunded");
    } else if (eventType.startsWith("charge.dispute") && reference) {
      await markPaymentFailedOrAbandoned(reference, "disputed");
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed webhook JSON" }, { status: 400 });
  }
}
