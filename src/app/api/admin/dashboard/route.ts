import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/lib/auth";
import {
  enrolClubInSalon,
  getAdminDashboardSnapshot,
  lookupCustomerByQrOrQuery,
  replaceLostCard,
  updateBookingStatus,
  updateCatalogueItemByAdmin,
  updateClubTierByAdmin,
  updateSettingsByAdmin,
} from "@/lib/store";
import { createSignedPhotoUrl } from "@/lib/uploads";
import { csvEscape, isValidNgPhone } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const staff = await getStaffSession();
  if (!staff) {
    return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const lookup = searchParams.get("lookup");

  if (lookup !== null) {
    if (
      staff.role !== "owner_admin" &&
      staff.role !== "front_desk"
    ) {
      return NextResponse.json(
        { error: "Only Owner/Admin or Front Desk can look up till records." },
        { status: 403 }
      );
    }
    const result = await lookupCustomerByQrOrQuery(lookup);
    return NextResponse.json({ ok: true, ...result });
  }

  const snapshot = await getAdminDashboardSnapshot(staff.id, staff.role);

  // CSV export (Owner/Admin only, with formula-injection protection)
  if (searchParams.get("export") === "csv") {
    if (staff.role !== "owner_admin") {
      return NextResponse.json(
        { error: "CSV export is restricted to Owner/Admin accounts." },
        { status: 403 }
      );
    }

    const header = [
      "Booking Ref",
      "Customer",
      "Phone",
      "Category",
      "Service",
      "Price Snapshot (NGN)",
      "Price Charged (NGN)",
      "Price Category",
      "Status",
      "Scheduled Start",
    ].join(",");

    const rows = snapshot.bookings.map((b) =>
      [
        csvEscape(b.bookingRef),
        csvEscape(b.customerName),
        csvEscape(b.customerPhoneE164),
        csvEscape(b.category),
        csvEscape(b.serviceNameSnapshot),
        csvEscape(b.priceAtBookingNgn),
        csvEscape(b.priceChargedNgn),
        csvEscape(b.priceCategory),
        csvEscape(b.status),
        csvEscape(b.scheduledStart),
      ].join(",")
    );

    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="born-elite-bookings.csv"',
      },
    });
  }

  // Generate expiring signed URLs ONLY for authorized bookings' hairstyle photos
  const bookingsWithSignedPhotos = await Promise.all(
    snapshot.bookings.map(async (b) => ({
      ...b,
      hairstyleSignedUrl: b.hairstylePhotoPath
        ? await createSignedPhotoUrl(b.hairstylePhotoPath, 300)
        : null,
    }))
  );

  return NextResponse.json({
    ok: true,
    viewer: staff,
    ...snapshot,
    bookings: bookingsWithSignedPhotos,
  });
}

export async function PATCH(request: NextRequest) {
  const staff = await getStaffSession();
  if (!staff) {
    return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");

    if (action === "booking_status") {
      const booking = await updateBookingStatus({
        bookingId: String(body.bookingId ?? ""),
        status: body.status as
          | "booked"
          | "arrived"
          | "completed"
          | "cancelled"
          | "no_show",
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, booking });
    }

    if (action === "in_salon_enrol") {
      if (staff.role !== "owner_admin" && staff.role !== "front_desk") {
        return NextResponse.json(
          { error: "Only Owner/Admin or Front Desk can enrol club members in-salon." },
          { status: 403 }
        );
      }
      const phone = String(body.phone ?? "");
      if (!isValidNgPhone(phone)) {
        return NextResponse.json({ error: "Invalid Nigerian phone number." }, { status: 400 });
      }
      const res = await enrolClubInSalon({
        fullName: String(body.fullName ?? ""),
        phone,
        email: String(body.email ?? ""),
        tierId: String(body.tierId ?? "premium"),
        membershipType: body.membershipType === "family" ? "family" : "single",
        familyMembers: Array.isArray(body.familyMembers)
          ? (body.familyMembers as { fullName: string; phone?: string; isMinor?: boolean }[])
          : [],
        personalClipper: Boolean(body.personalClipper),
        deliveryMethod: body.deliveryMethod === "delivery" ? "delivery" : "pickup",
        deliveryAddress: String(body.deliveryAddress ?? ""),
        channel:
          body.channel === "pos"
            ? "pos"
            : body.channel === "bank_transfer"
            ? "bank_transfer"
            : "cash",
        proofRef: String(body.proofRef ?? "TILL-RECEIPT"),
        staffId: staff.id,
        staffName: staff.name,
      });
      return NextResponse.json({ ok: true, ...res });
    }

    // Owner/Admin-only operations
    if (staff.role !== "owner_admin") {
      return NextResponse.json(
        { error: "Only Owner/Admin can perform this action." },
        { status: 403 }
      );
    }

    if (action === "replace_lost_card") {
      const res = await replaceLostCard({
        cardId: String(body.cardId ?? ""),
        reason: String(body.reason ?? "Lost card replaced"),
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, ...res });
    }

    if (action === "update_catalogue_item") {
      const item = await updateCatalogueItemByAdmin({
        id: String(body.id ?? ""),
        name: String(body.name ?? ""),
        priceNgn: Number(body.priceNgn ?? 0),
        durationMinutes:
          typeof body.durationMinutes === "number"
            ? body.durationMinutes
            : undefined,
        description:
          typeof body.description === "string" ? body.description : undefined,
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, item });
    }

    if (action === "update_club_tier") {
      const tier = await updateClubTierByAdmin({
        id: String(body.id ?? ""),
        name: String(body.name ?? ""),
        singlePriceNgn: Number(body.singlePriceNgn ?? 0),
        familyPriceNgn: Number(body.familyPriceNgn ?? 0),
        memberDiscountPercent: Number(body.memberDiscountPercent ?? 20),
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, tier });
    }

    if (action === "update_settings") {
      const settings = await updateSettingsByAdmin({
        address: typeof body.address === "string" ? body.address : undefined,
        electronicLoyaltyEnabled:
          typeof body.electronicLoyaltyEnabled === "boolean"
            ? body.electronicLoyaltyEnabled
            : undefined,
        onlineNonClubEarnsLoyalty:
          typeof body.onlineNonClubEarnsLoyalty === "boolean"
            ? body.onlineNonClubEarnsLoyalty
            : undefined,
        personalClipperPriceNgn:
          typeof body.personalClipperPriceNgn === "number"
            ? body.personalClipperPriceNgn
            : undefined,
        cardDeliveryFeeNgn:
          typeof body.cardDeliveryFeeNgn === "number"
            ? body.cardDeliveryFeeNgn
            : undefined,
        productOrdersInApp:
          typeof body.productOrdersInApp === "boolean"
            ? body.productOrdersInApp
            : undefined,
        actorId: staff.id,
        actorName: staff.name,
      });
      return NextResponse.json({ ok: true, settings });
    }

    return NextResponse.json({ error: "Unknown admin action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Admin action failed." },
      { status: 400 }
    );
  }
}
