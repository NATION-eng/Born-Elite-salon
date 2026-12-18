import { NextRequest, NextResponse } from "next/server";
import { sendGiftCardEmail } from "@/lib/email";
import { getPaystackMode, verifyPaystackTransaction } from "@/lib/paystack";
import {
  completeVerifiedPayment,
  markPaymentFailedOrAbandoned,
} from "@/lib/store";
import { formatLagosDate, formatNaira } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      reference?: string;
      sandboxOutcome?: "success" | "failed" | "abandoned";
      paidAmountKobo?: number;
    };

    const reference = body.reference?.trim();
    if (!reference) {
      return NextResponse.json(
        { error: "Payment reference is required." },
        { status: 400 }
      );
    }

    const mode = getPaystackMode();

    // Only allow simulated outcomes when server is explicitly running in sandbox_stub mode (no sk_test/sk_live key yet).
    if (mode === "sandbox_stub") {
      const outcome = body.sandboxOutcome;
      if (!outcome) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Payment is pending verification. Returning to the site without verified Paystack confirmation will not activate membership.",
          },
          { status: 402 }
        );
      }
      if (outcome !== "success") {
        await markPaymentFailedOrAbandoned(reference, outcome);
        return NextResponse.json(
          {
            ok: false,
            status: outcome,
            error: `Payment ${outcome}. Membership was NOT activated — you may safely retry without being double-charged.`,
          },
          { status: 402 }
        );
      }

      const result = await completeVerifiedPayment({
        reference,
        paidAmountKobo: Number(body.paidAmountKobo ?? 0),
        currency: "NGN",
        transactionId: `SBX-TX-${Date.now()}`,
      });

      if (!result.ok) {
        return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
      }
      if (
        !result.alreadyProcessed &&
        result.card?.cardType === "gift" &&
        result.card.ownerEmail
      ) {
        await sendGiftCardEmail({
          to: result.card.ownerEmail,
          holderName: result.card.holderName ?? result.card.ownerName,
          cardNumber: result.card.cardNumber,
          valueLabel: formatNaira(result.card.valueNgn ?? 0),
          serviceName: result.card.serviceName,
          expiresLabel: result.card.expiresAt
            ? formatLagosDate(result.card.expiresAt)
            : undefined,
        });
      }
      return NextResponse.json({
        ok: true,
        mode,
        alreadyProcessed: result.alreadyProcessed,
        payment: result.payment,
        membership: result.membership,
        card: result.card,
      });
    }

    // Real Paystack Test / Live verification
    const verified = await verifyPaystackTransaction(reference);
    if (!verified.verified) {
      if (verified.status === "failed" || verified.status === "abandoned") {
        await markPaymentFailedOrAbandoned(reference, verified.status);
      }
      return NextResponse.json(
        {
          ok: false,
          status: verified.status,
          error: "Paystack has not confirmed successful payment for this reference.",
        },
        { status: 402 }
      );
    }

    const result = await completeVerifiedPayment({
      reference: verified.reference,
      paidAmountKobo: verified.amountKobo,
      currency: verified.currency,
      transactionId: verified.transactionId,
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    if (
      !result.alreadyProcessed &&
      result.card?.cardType === "gift" &&
      result.card.ownerEmail
    ) {
      await sendGiftCardEmail({
        to: result.card.ownerEmail,
        holderName: result.card.holderName ?? result.card.ownerName,
        cardNumber: result.card.cardNumber,
        valueLabel: formatNaira(result.card.valueNgn ?? 0),
        serviceName: result.card.serviceName,
        expiresLabel: result.card.expiresAt
          ? formatLagosDate(result.card.expiresAt)
          : undefined,
      });
    }

    return NextResponse.json({
      ok: true,
      mode,
      alreadyProcessed: result.alreadyProcessed,
      payment: result.payment,
      membership: result.membership,
      card: result.card,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification error" },
      { status: 500 }
    );
  }
}
