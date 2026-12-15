"use server";

import { revalidatePath } from "next/cache";
import type { QueryFilter } from "mongoose";
import { connectDB } from "@/lib/db";
import Event, { type EventDoc } from "@/lib/models/Event";
import Reservation from "@/lib/models/Reservation";
import Payment from "@/lib/models/Payment";
import { requireUser } from "@/lib/auth/dal";
import { mpesaCodeSchema, type ActionResult } from "@/lib/validation";
import { startOfToday } from "@/lib/format";

const OPEN_RESERVATION_FILTER = {
  status: "published" as const,
  reservationDeadline: { $gt: new Date() },
  date: { $gte: startOfToday() },
};

/**
 * Reserve a spot. Seat counting is atomic: the event document is only
 * incremented when confirmedCount < capacity, so concurrent requests can
 * never oversell. Falls back to the waitlist when full.
 */
export async function reserveSpot(eventId: string): Promise<ActionResult & { status?: string }> {
  const user = await requireUser(`/events`);
  await connectDB();

  const existing = await Reservation.findOne({ eventId, userId: user.id }).lean();
  if (existing?.status === "confirmed") {
    return { ok: false, error: "You already have a spot for this event." };
  }
  if (existing?.status === "waitlisted") {
    return { ok: false, error: `You're already on the waitlist (#${existing.waitlistPosition}).` };
  }

  // Try to claim a seat atomically.
  const claimFilter: QueryFilter<EventDoc> = {
    _id: eventId,
    ...OPEN_RESERVATION_FILTER,
    $expr: { $lt: ["$confirmedCount", "$capacity"] },
  };
  const claimed = await Event.findOneAndUpdate(
    claimFilter,
    { $inc: { confirmedCount: 1 } },
    { returnDocument: "after" }
  );

  if (claimed) {
    try {
      await Reservation.findOneAndUpdate(
        { eventId, userId: user.id },
        {
          $set: {
            status: "confirmed",
            waitlistPosition: null,
            reservedAt: new Date(),
            cancelledAt: null,
          },
        },
        { upsert: true }
      );
    } catch (err) {
      await Event.findByIdAndUpdate(eventId, { $inc: { confirmedCount: -1 } });
      throw err;
    }
    revalidateEvent(eventId, claimed.slug);
    return { ok: true, status: "confirmed", message: "Spot reserved! Submit your M-Pesa code below." };
  }

  // No seat — check the event is still open, then join the waitlist.
  const waitlistFilter: QueryFilter<EventDoc> = { _id: eventId, ...OPEN_RESERVATION_FILTER };
  const waitlisted = await Event.findOneAndUpdate(
    waitlistFilter,
    { $inc: { waitlistCount: 1 } },
    { returnDocument: "after" }
  );
  if (!waitlisted) {
    return { ok: false, error: "Reservations are closed for this event." };
  }
  try {
    await Reservation.findOneAndUpdate(
      { eventId, userId: user.id },
      {
        $set: {
          status: "waitlisted",
          waitlistPosition: waitlisted.waitlistCount,
          reservedAt: new Date(),
          cancelledAt: null,
        },
      },
      { upsert: true }
    );
  } catch (err) {
    await Event.findByIdAndUpdate(eventId, { $inc: { waitlistCount: -1 } });
    throw err;
  }
  revalidateEvent(eventId, waitlisted.slug);
  return {
    ok: true,
    status: "waitlisted",
    message: `This hangout is full — you're #${waitlisted.waitlistCount} on the waitlist.`,
  };
}

/**
 * Cancel a reservation. If a confirmed seat is freed, the earliest waitlisted
 * member is promoted atomically so the seat is never lost.
 */
export async function cancelReservation(reservationId: string): Promise<ActionResult> {
  const user = await requireUser("/dashboard");
  await connectDB();

  const reservation = await Reservation.findById(reservationId);
  if (!reservation) return { ok: false, error: "Reservation not found." };
  const isOwner = reservation.userId.toString() === user.id;
  if (!isOwner && user.role !== "admin") return { ok: false, error: "Not allowed." };
  if (reservation.status === "cancelled") {
    return { ok: false, error: "This reservation is already cancelled." };
  }

  const event = await Event.findById(reservation.eventId).lean();
  if (event && new Date(event.date) < startOfToday()) {
    return { ok: false, error: "This event has already happened." };
  }

  const wasConfirmed = reservation.status === "confirmed";
  const wasWaitlisted = reservation.status === "waitlisted";
  reservation.status = "cancelled";
  reservation.cancelledAt = new Date();
  reservation.waitlistPosition = null;
  await reservation.save();

  if (event) {
    if (wasWaitlisted) {
      await Event.findByIdAndUpdate(event._id, { $inc: { waitlistCount: -1 } });
    } else if (wasConfirmed) {
      // Promote the earliest waitlisted member into the freed seat, if any.
      const next = await Reservation.findOneAndUpdate(
        { eventId: event._id, status: "waitlisted" },
        { $set: { status: "confirmed", waitlistPosition: null } },
        { sort: { waitlistPosition: 1 }, returnDocument: "after" }
      );
      if (next) {
        await Event.findByIdAndUpdate(event._id, { $inc: { waitlistCount: -1 } });
      } else {
        await Event.findByIdAndUpdate(event._id, { $inc: { confirmedCount: -1 } });
      }
    }
    revalidateEvent(event._id.toString(), event.slug);
  }
  revalidatePath("/dashboard");
  return { ok: true, message: "Reservation cancelled." };
}

/**
 * Submit an M-Pesa transaction code for a confirmed reservation. Creates (or
 * resubmits, after rejection) the payment record in "submitted" state — an
 * admin must verify it before it counts as paid.
 */
export async function submitMpesaCode(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser("/dashboard");
  const reservationId = String(formData.get("reservationId") ?? "");
  const parsed = mpesaCodeSchema.safeParse(formData.get("mpesaCode"));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid code" };
  }

  await connectDB();
  const reservation = await Reservation.findById(reservationId).lean();
  if (!reservation || reservation.userId.toString() !== user.id) {
    return { ok: false, error: "Reservation not found." };
  }
  if (reservation.status !== "confirmed") {
    return { ok: false, error: "Only confirmed reservations can submit payment." };
  }

  const event = await Event.findById(reservation.eventId).lean();
  if (!event) return { ok: false, error: "Event not found." };

  const existing = await Payment.findOne({ reservationId }).lean();
  if (existing) {
    if (existing.status === "submitted") {
      return { ok: false, error: "Payment already submitted — awaiting verification." };
    }
    if (existing.status === "verified") {
      return { ok: false, error: "Payment already verified." };
    }
    if (existing.status === "refunded") {
      return { ok: false, error: "This payment was refunded. Contact an organizer." };
    }
    // Rejected → resubmit with the new code.
    try {
      await Payment.findByIdAndUpdate(existing._id, {
        mpesaCode: parsed.data,
        status: "submitted",
        rejectionReason: "",
        submittedAt: new Date(),
        verifiedAt: null,
        verifiedBy: null,
      });
    } catch (err) {
      if (isDuplicateKey(err)) {
        return { ok: false, error: "That M-Pesa code has already been used for another reservation." };
      }
      throw err;
    }
  } else {
    try {
      await Payment.create({
        reservationId,
        userId: user.id,
        eventId: event._id,
        amount: event.contributionAmount,
        mpesaCode: parsed.data,
        status: "submitted",
      });
    } catch (err) {
      if (isDuplicateKey(err)) {
        return { ok: false, error: "That M-Pesa code has already been used for another reservation." };
      }
      throw err;
    }
  }

  revalidatePath("/dashboard");
  revalidatePath(`/events/${event.slug}`);
  return { ok: true, message: "Payment submitted — it will be verified by an organizer." };
}

function isDuplicateKey(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}

function revalidateEvent(eventId: string, slug: string) {
  revalidatePath(`/events/${slug}`);
  revalidatePath("/events");
  revalidatePath("/dashboard");
}
