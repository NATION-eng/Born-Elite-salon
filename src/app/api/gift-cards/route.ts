import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { sendGiftCardEmail } from "@/lib/email";
import { initializePaystackTransaction } from "@/lib/paystack";
import {
  initiateGiftCardPurchase,
  redeemGiftCardAtomic,
} from "@/lib/store";
import { formatLagosDate, formatNaira, isValidNgPhone } from "@/lib/utils";

const GiftPurchaseSchema = z.object({
  amountNgn: z.number().min(1000).default(20000),
  serviceId: z.string().optional(),
  buyerName: z.string().min(2),
  buyerPhone: z.string().refine(isValidNgPhone, "Enter a valid buyer phone number."),
  buyerEmail: z.string().email("Enter a valid buyer email."),
  holderName: z.string().min(2),
  holderPhone: z.string().optional(),
  channel: z.enum(["paystack", "cash", "pos", "bank_transfer"]).default("paystack"),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = GiftPurchaseSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid gift card details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let staffId: string | undefined;
    let staffName: string | undefined;

    if (d.channel !== "paystack") {
      const staff = await getStaffSession();
      if (!staff || (staff.role !== "owner_admin" && staff.role !== "front_desk")) {
        return NextResponse.json(
          { error: "Staff authentication required for in-salon gift card issuance." },
          { status: 403 }
        );
      }
      staffId = staff.id;
      staffName = staff.name;
    }

    const { card, payment } = await initiateGiftCardPurchase({
      ...d,
      staffId,
      staffName,
    });

    if (d.channel === "paystack") {
      const origin =
        process.env.NEXT_PUBLIC_APP_URL ||
        request.nextUrl.origin ||
        "http://localhost:3000";

      const paystack = await initializePaystackTransaction({
        email: payment.customerEmail,
        amountNgn: payment.amountNgn,
        reference: payment.reference,
        callbackUrl: `${origin}/gift-cards?verify=${encodeURIComponent(payment.reference)}`,
        metadata: {
          purpose: "gift_card",
          cardNumber: card.cardNumber,
        },
      });

      return NextResponse.json({
        ok: true,
        mode: paystack.mode,
        reference: paystack.reference,
        authorizationUrl: paystack.authorizationUrl,
        card,
        payment,
      });
    }

    if (card.ownerEmail && card.status === "active") {
      await sendGiftCardEmail({
        to: card.ownerEmail,
        holderName: card.holderName ?? card.ownerName,
        cardNumber: card.cardNumber,
        valueLabel: formatNaira(card.valueNgn ?? 0),
        serviceName: card.serviceName,
        expiresLabel: card.expiresAt ? formatLagosDate(card.expiresAt) : undefined,
      });
    }

    return NextResponse.json({ ok: true, card, payment }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not issue gift card." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const staff = await getStaffSession();
  if (!staff || (staff.role !== "owner_admin" && staff.role !== "front_desk")) {
    return NextResponse.json(
      { error: "Only Owner/Admin or Front Desk can redeem gift cards at the till." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as { qrOrCode?: string };
    if (!body.qrOrCode?.trim()) {
      return NextResponse.json({ error: "Enter or scan a gift card code." }, { status: 400 });
    }

    const res = await redeemGiftCardAtomic({
      qrOrCode: body.qrOrCode,
      staffId: staff.id,
      staffName: staff.name,
    });

    return NextResponse.json(res, { status: res.ok ? 200 : 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Redemption failed." },
      { status: 400 }
    );
  }
}
