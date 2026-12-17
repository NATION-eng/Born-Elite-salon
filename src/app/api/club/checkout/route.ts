import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { initializePaystackTransaction } from "@/lib/paystack";
import { initiateClubMembershipCheckout } from "@/lib/store";
import { isValidNgPhone } from "@/lib/utils";

const PaywallSchema = z.object({
  fullName: z.string().min(2, "Full name is required."),
  phone: z.string().refine(isValidNgPhone, "Enter a valid Nigerian phone number."),
  email: z.string().email("Enter a valid email address."),
  tierId: z.string().min(1),
  membershipType: z.enum(["single", "family"]),
  familyMembers: z
    .array(
      z.object({
        fullName: z.string(),
        phone: z.string().optional(),
        isMinor: z.boolean().optional(),
      })
    )
    .default([]),
  personalClipper: z.boolean().default(false),
  deliveryMethod: z.enum(["delivery", "pickup"]),
  deliveryAddress: z.string().optional(),
  consentAccepted: z.boolean().refine((v) => v === true, "Please accept the membership terms & privacy notice."),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = PaywallSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid paywall details." },
        { status: 400 }
      );
    }

    // Notice any client-supplied amount is completely ignored; initiateClubMembershipCheckout computes price on server.
    const { payment, membership, expectedAmountNgn } =
      await initiateClubMembershipCheckout(parsed.data);

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.nextUrl.origin ||
      "http://localhost:3000";

    const paystack = await initializePaystackTransaction({
      email: payment.customerEmail,
      amountNgn: expectedAmountNgn,
      reference: payment.reference,
      callbackUrl: `${origin}/club?verify=${encodeURIComponent(payment.reference)}`,
      metadata: {
        purpose: "club_membership",
        membershipNumber: membership.membershipNumber,
        tierId: membership.tierId,
        membershipType: membership.membershipType,
      },
    });

    return NextResponse.json({
      ok: true,
      mode: paystack.mode,
      reference: paystack.reference,
      authorizationUrl: paystack.authorizationUrl,
      expectedAmountNgn,
      membershipNumber: membership.membershipNumber,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not initialize Paystack checkout." },
      { status: 400 }
    );
  }
}
