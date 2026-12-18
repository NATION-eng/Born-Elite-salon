import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { createBooking, lookupSingleBookingReadOnly } from "@/lib/store";
import { formatLagosDateTime, isValidNgPhone } from "@/lib/utils";

const BookingSchema = z.object({
  customerName: z.string().min(2, "Please enter your full name."),
  customerPhone: z.string().refine(isValidNgPhone, "Enter a valid Nigerian phone number (e.g. 0814 874 1382)."),
  customerEmail: z.string().email("Enter a valid email address.").optional().or(z.literal("")),
  category: z.enum(["male", "female", "kids", "spa"]),
  serviceId: z.string().min(1),
  addOnIds: z.array(z.string()).optional(),
  assignedStaffId: z.string().optional(),
  scheduledStartIso: z.string().min(1),
  hairstyleName: z.string().optional(),
  hairstyleDescription: z.string().optional(),
  hairstylePhotoPath: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  notes: z.string().optional(),
  consentAccepted: z.boolean().refine((v) => v === true, "Consent is required to book."),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = BookingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.category === "kids" && (!d.guardianName?.trim() || !d.guardianPhone?.trim())) {
      return NextResponse.json(
        { error: "Parent/guardian name and contact are required for Kids bookings (NDPA 2023)." },
        { status: 400 }
      );
    }

    const booking = await createBooking({
      customerName: d.customerName,
      customerPhone: d.customerPhone,
      customerEmail: d.customerEmail || undefined,
      category: d.category,
      serviceId: d.serviceId,
      addOnIds: d.addOnIds,
      assignedStaffId: d.assignedStaffId || undefined,
      scheduledStartIso: d.scheduledStartIso,
      hairstyleName: d.hairstyleName,
      hairstyleDescription: d.hairstyleDescription,
      hairstylePhotoPath: d.hairstylePhotoPath,
      guardianName: d.guardianName,
      guardianPhone: d.guardianPhone,
      notes: d.notes,
    });

    if (booking.customerEmail) {
      await sendBookingConfirmationEmail({
        to: booking.customerEmail,
        customerName: booking.customerName,
        bookingRef: booking.bookingRef,
        serviceName: booking.serviceNameSnapshot,
        scheduledLabel: formatLagosDateTime(booking.scheduledStart),
      });
    }

    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not complete booking." },
      { status: 400 }
    );
  }
}

/**
 * C-09 / V16-04: Booking reference + phone is strictly a single-booking read-only lookup.
 * It NEVER returns club cards, loyalty stamps, gift cards, or complaint records.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get("ref") ?? "";
  const phone = searchParams.get("phone") ?? "";

  if (!ref.trim() || !isValidNgPhone(phone)) {
    return NextResponse.json(
      { error: "Provide both your booking reference and phone number." },
      { status: 400 }
    );
  }

  const booking = await lookupSingleBookingReadOnly(ref, phone);
  if (!booking) {
    return NextResponse.json(
      { error: "No matching booking found for that reference and phone number." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, booking });
}
