import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/lib/auth";
import { sendLoyaltyVoucherEmail } from "@/lib/email";
import {
  awardOrReverseLoyaltyStampByStaff,
  checkInWithInHouseQr,
  checkLoyaltyVisitorStatus,
  claimDynamicTillStamp,
  issueDynamicTillToken,
  redeemLoyaltyVoucherAtomic,
  reviewReferral,
  rotateInHouseLoyaltyQrNonce,
  submitReferral,
  verifyInHouseLoyaltyQr,
} from "@/lib/store";
import { isValidNgPhone } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");

    if (action === "verify_inhouse_qr") {
      const qrCode = String(body.qrCode ?? "");
      const check = await verifyInHouseLoyaltyQr(qrCode);
      return NextResponse.json(check, { status: check.valid ? 200 : 400 });
    }

    if (action === "check_phone") {
      const phone = String(body.phone ?? "");
      if (!isValidNgPhone(phone)) {
        return NextResponse.json(
          { error: "Enter a valid Nigerian phone number (e.g. 0814 874 1382)." },
          { status: 400 }
        );
      }
      const status = await checkLoyaltyVisitorStatus(phone);
      return NextResponse.json({ ok: true, ...status });
    }

    if (action === "checkin_inhouse_qr") {
      const qrCode = String(body.qrCode ?? "");
      const phone = String(body.phone ?? "");
      const customerName =
        typeof body.customerName === "string" ? body.customerName : undefined;
      const email = typeof body.email === "string" ? body.email.trim() : undefined;
      const serviceName =
        typeof body.serviceName === "string" ? body.serviceName : undefined;

      if (!qrCode.trim() || !isValidNgPhone(phone)) {
        return NextResponse.json(
          { error: "Scan the Born Elite in-house QR and enter a valid phone number." },
          { status: 400 }
        );
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { error: "Enter a valid email address or leave email empty." },
          { status: 400 }
        );
      }

      const res = await checkInWithInHouseQr({
        qrCode,
        phone,
        customerName,
        email,
        serviceName,
      });

      let emailSent = false;
      if (res.voucher && res.account.email) {
        const mail = await sendLoyaltyVoucherEmail({
          to: res.account.email,
          customerName: res.account.customerName,
          rewardLabel: res.voucher.label,
          voucherCode: res.voucher.code,
          visitCountLabel:
            res.rewardUnlocked === "half_price"
              ? "You completed 4 visits in Round 1. Your 5th visit is 50% off"
              : "You completed 4 visits in Round 2. Your 5th visit service is free",
        });
        emailSent = mail.sent;
      }

      return NextResponse.json({ ok: true, ...res, emailSent });
    }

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
        { error: "Authorized staff sign-in required." },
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

    if (action === "rotate_inhouse_qr") {
      if (staff.role !== "owner_admin") {
        return NextResponse.json(
          { error: "Only Owner/Admin can rotate the in-house QR." },
          { status: 403 }
        );
      }
      const rotated = await rotateInHouseLoyaltyQrNonce({
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, ...rotated });
    }

    if (action === "redeem_voucher") {
      const code = String(body.voucherCode ?? "");
      if (!code.trim()) {
        return NextResponse.json(
          { error: "Enter or scan a voucher code." },
          { status: 400 }
        );
      }
      const res = await redeemLoyaltyVoucherAtomic({
        code,
        staffId: staff.id,
        staffName: staff.name,
      });
      return NextResponse.json(res, { status: res.ok ? 200 : 400 });
    }

    if (action === "staff_stamp" || action === "staff_reverse") {
      const phone = String(body.phone ?? "");
      const customerName = String(body.customerName ?? "");
      const serviceName = String(body.serviceName ?? "Qualifying Visit");
      const reason = String(body.reason ?? "");
      if (!isValidNgPhone(phone)) {
        return NextResponse.json(
          { error: "Enter a valid Nigerian phone number." },
          { status: 400 }
        );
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
    const message = err instanceof Error ? err.message : "Loyalty request failed.";
    return NextResponse.json(
      { error: message, code: message === "NEWCOMER_FORM_REQUIRED" ? "NEWCOMER_FORM_REQUIRED" : undefined },
      { status: 400 }
    );
  }
}
