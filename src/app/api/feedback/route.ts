import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { submitFeedback, updateFeedbackByStaff } from "@/lib/store";

const FeedbackSchema = z.object({
  type: z.enum(["complaint", "positive_remark"]),
  customerName: z.string().optional(),
  customerContact: z.string().min(4, "Please provide your phone number or email."),
  isAnonymous: z.boolean().default(false),
  serviceName: z.string().optional(),
  visitDate: z.string().optional(),
  rating: z.number().min(1).max(5).default(5),
  category: z.string().min(2),
  message: z.string().min(5, "Please share a brief description."),
  namedStaffId: z.string().optional(),
  testimonialConsent: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = FeedbackSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid feedback form." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (!d.isAnonymous && (!d.customerName || d.customerName.trim().length < 2)) {
      return NextResponse.json(
        { error: "Please enter your name or toggle anonymous submission." },
        { status: 400 }
      );
    }

    const item = await submitFeedback({
      type: d.type,
      customerName: d.customerName ?? "Anonymous",
      customerContact: d.customerContact,
      isAnonymous: d.isAnonymous,
      serviceName: d.serviceName,
      visitDate: d.visitDate,
      rating: d.rating,
      category: d.category,
      message: d.message,
      namedStaffId: d.namedStaffId || undefined,
      testimonialConsent: d.testimonialConsent,
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not submit feedback." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const staff = await getStaffSession();
  if (!staff) {
    return NextResponse.json({ error: "Staff authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      feedbackId?: string;
      status?: "new" | "in_review" | "responded" | "resolved" | "closed";
      assignedStaffId?: string;
      noteBody?: string;
      isInternalNote?: boolean;
      testimonialPublished?: boolean;
    };

    if (!body.feedbackId) {
      return NextResponse.json({ error: "feedbackId is required." }, { status: 400 });
    }

    const updated = await updateFeedbackByStaff({
      feedbackId: body.feedbackId,
      actorId: staff.id,
      actorName: staff.name,
      actorRole: staff.role,
      status: body.status,
      assignedStaffId: body.assignedStaffId,
      noteBody: body.noteBody,
      isInternalNote: body.isInternalNote,
      testimonialPublished: body.testimonialPublished,
    });

    return NextResponse.json({ ok: true, item: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Update failed.";
    const status = msg.startsWith("Access denied") || msg.startsWith("Only Owner") ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
