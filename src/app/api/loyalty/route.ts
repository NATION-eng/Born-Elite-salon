import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/lib/auth";
import {
  awardOrReverseLoyaltyStampByStaff,
  claimDynamicTillStamp,
  issueDynamicTillToken,
  reviewReferral,
  submitReferral,
} from "@/lib/store";
import { isValidNgPhone } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");

    if (action === "claim_till_token") {
      const token = String(body.token ?? "");
      const customerName = String(body.customerName ?? "");
      const phone = String(body.phone ?? "");
      if (!token.trim() || customerName.trim().length < 2 || !isValidNgPhone(phone)) {
        return NextResponse.json(
          { error: "Provide your full name, valid Nigerian phone, and the single-use till token." },
          { status: 400 }
        );
      }
      const res = await claimDynamicTillStamp({ token, customerName, phone });
      return NextResponse.json({ ok: true, ...res });
    }

    if (action === "submit_referral") {
      const referrerName = String(body.referrerName ?? "");
      const referrerPhone = String(body.referrerPhone ?? "");
      const referredName = String(body.referredName ?? "");
      const referredPhone = String(body.referredPhone ?? "");
      const firstVisitDate = String(body.firstVisitDate ?? "");
      const evidenceNote = String(body.evidenceNote ?? "");
      const thirdPartyConsentConfirmed = Boolean(body.thirdPartyConsentConfirmed);

      if (
        referrerName.trim().length < 2 ||
        referredName.trim().length < 2 ||
        !isValidNgPhone(referrerPhone) ||
        !isValidNgPhone(referredPhone) ||
        !firstVisitDate
      ) {
        return NextResponse.json(
          { error: "Complete referrer/referred names, valid Nigerian phone numbers, and first visit date." },
          { status: 400 }
        );
      }

      const referral = await submitReferral({
        referrerName,
        referrerPhone,
        referredName,
        referredPhone,
        firstVisitDate,
        evidenceNote,
        thirdPartyConsentConfirmed,
      });
      return NextResponse.json({ ok: true, referral }, { status: 201 });
    }

    // Staff-only loyalty & referral actions
    const staff = await getStaffSession();
    if (!staff || (staff.role !== "owner_admin" && staff.role !== "front_desk")) {
      return NextResponse.json(
        { error: "Authorized Owner/Admin or Front Desk login required." },
        { status: 403 }
      );
    }

    if (action === "issue_till_token") {
      const serviceName = String(body.serviceName ?? "Qualifying Salon Service");
      const token = await issueDynamicTillToken({
        serviceName,
        staffId: staff.id,
        staffName: staff.name,
      });
      return NextResponse.json({ ok: true, tillToken: token });
    }

    if (action === "staff_stamp" || action === "staff_reverse") {
      const phone = String(body.phone ?? "");
      const customerName = String(body.customerName ?? "");
      const serviceName = String(body.serviceName ?? "Qualifying Visit");
      const reason = String(body.reason ?? "");
      if (!isValidNgPhone(phone)) {
        return NextResponse.json({ error: "Enter a valid Nigerian phone number." }, { status: 400 });
      }
      const account = await awardOrReverseLoyaltyStampByStaff({
        phone,
        customerName: customerName || "Walk-in Customer",
        serviceName,
        action: action === "staff_reverse" ? "reverse" : "stamp",
        reason,
        staffId: staff.id,
        staffName: staff.name,
        staffRole: staff.role,
      });
      return NextResponse.json({ ok: true, account });
    }

    if (action === "review_referral") {
      const referralId = String(body.referralId ?? "");
      const decision = body.decision === "rejected" ? "rejected" : "verified";
      const reason = String(body.reason ?? "");
      const referral = await reviewReferral({
        referralId,
        decision,
        reason,
        staffId: staff.id,
        staffName: staff.name,
      });
      return NextResponse.json({ ok: true, referral });
    }

    return NextResponse.json({ error: "Unknown loyalty action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Loyalty request failed." },
      { status: 400 }
    );
  }
}
