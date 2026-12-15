"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import Event from "@/lib/models/Event";
import Payment from "@/lib/models/Payment";
import Reservation from "@/lib/models/Reservation";
import { requireAdmin } from "@/lib/auth/dal";
import { eventSchema, type ActionResult } from "@/lib/validation";
import { EVENT_CATEGORIES, EVENT_STATUSES } from "@/lib/constants";

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "event"}-${randomBytes(3).toString("hex")}`;
}

/** Approve a submitted payment. Only 'submitted' payments can transition. */
export async function verifyPayment(paymentId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  await connectDB();
  const updated = await Payment.findOneAndUpdate(
    { _id: paymentId, status: "submitted" },
    { status: "verified", verifiedBy: admin.id, verifiedAt: new Date(), rejectionReason: "" }
  );
  if (!updated) return { ok: false, error: "Payment not found or already processed." };
  revalidatePath("/admin/payments");
  return { ok: true, message: `Verified ${updated.mpesaCode}` };
}

/** Reject a submitted payment with a reason shown to the member. */
export async function rejectPayment(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const paymentId = String(formData.get("paymentId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 300);
  if (!reason) return { ok: false, error: "A rejection reason is required." };

  await connectDB();
  const updated = await Payment.findOneAndUpdate(
    { _id: paymentId, status: "submitted" },
    { status: "rejected", rejectionReason: reason, verifiedAt: null, verifiedBy: null }
  );
  if (!updated) return { ok: false, error: "Payment not found or already processed." };
  revalidatePath("/admin/payments");
  return { ok: true, message: `Rejected ${updated.mpesaCode}` };
}

/** Mark a verified payment as refunded (manual refunds happen off-platform). */
export async function markPaymentRefunded(paymentId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  await connectDB();
  const updated = await Payment.findOneAndUpdate(
    { _id: paymentId, status: "verified" },
    { status: "refunded", verifiedBy: admin.id }
  );
  if (!updated) return { ok: false, error: "Only verified payments can be refunded." };
  revalidatePath("/admin/payments");
  return { ok: true, message: "Marked as refunded" };
}

export async function createEvent(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  if (!EVENT_CATEGORIES.includes(parsed.data.category as never)) {
    return { ok: false, error: "Pick a valid category" };
  }
  await connectDB();
  const event = await Event.create({
    ...parsed.data,
    category: parsed.data.category as (typeof EVENT_CATEGORIES)[number],
    slug: slugify(parsed.data.title),
    organizerId: admin.id,
    status: "published",
  });
  redirect(`/events/${event.slug}`);
}

export async function updateEvent(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const eventId = String(formData.get("eventId") ?? "");
  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  await connectDB();
  const event = await Event.findByIdAndUpdate(eventId, parsed.data, { returnDocument: "after" });
  if (!event) return { ok: false, error: "Event not found" };
  revalidatePath(`/events/${event.slug}`);
  revalidatePath("/events");
  return { ok: true, message: "Event updated" };
}

export async function setEventStatus(
  eventId: string,
  status: (typeof EVENT_STATUSES)[number]
): Promise<ActionResult> {
  await requireAdmin();
  if (!EVENT_STATUSES.includes(status)) return { ok: false, error: "Invalid status" };
  await connectDB();
  const event = await Event.findByIdAndUpdate(eventId, { status }, { returnDocument: "after" });
  if (!event) return { ok: false, error: "Event not found" };
  revalidatePath(`/events/${event.slug}`);
  revalidatePath("/events");
  return { ok: true, message: `Event marked ${status}` };
}

/** Approve a member-submitted event so it becomes visible and reservable. */
export async function approveEvent(eventId: string): Promise<ActionResult> {
  await requireAdmin();
  await connectDB();
  const event = await Event.findOneAndUpdate(
    { _id: eventId, status: "pending" },
    { status: "published", reviewNote: "" },
    { returnDocument: "after" }
  );
  if (!event) return { ok: false, error: "Event not found or already reviewed." };
  revalidatePath("/admin/events");
  revalidatePath("/events");
  return { ok: true, message: `"${event.title}" published` };
}

/** Reject a member-submitted event with a note the organizer can see. */
export async function rejectEvent(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const eventId = String(formData.get("eventId") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);

  await connectDB();
  const event = await Event.findOneAndUpdate(
    { _id: eventId, status: "pending" },
    { status: "rejected", reviewNote: note },
    { returnDocument: "after" }
  );
  if (!event) return { ok: false, error: "Event not found or already reviewed." };
  revalidatePath("/admin/events");
  return { ok: true, message: `"${event.title}" rejected` };
}

/** Admin-side reservation listing for an event (foundation for the admin dashboard). */
export async function listEventReservations(eventId: string) {
  await requireAdmin();
  await connectDB();
  const docs = await Reservation.find({ eventId })
    .sort({ createdAt: 1 })
    .populate("userId", "name username email")
    .lean();
  return docs.map((r) => {
    const u = r.userId as unknown as { name?: string; username?: string; email?: string } | null;
    return {
      id: r._id.toString(),
      status: r.status,
      waitlistPosition: r.waitlistPosition,
      reservedAt: r.reservedAt.toISOString(),
      memberName: u?.name ?? "—",
      memberUsername: u?.username ?? "—",
      memberEmail: u?.email ?? "—",
    };
  });
}
