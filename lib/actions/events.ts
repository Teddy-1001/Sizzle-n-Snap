"use server";

import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import Event from "@/lib/models/Event";
import { requireUser } from "@/lib/auth/dal";
import { eventSchema, type ActionResult } from "@/lib/validation";
import { EVENT_CATEGORIES } from "@/lib/constants";

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "event"}-${randomBytes(3).toString("hex")}`;
}

/**
 * Member-submitted event. Always starts as "pending" — it only becomes
 * visible/reservable after an admin approves it.
 */
export async function submitEvent(
  _prev: unknown,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireUser("/events/new");
  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  if (!EVENT_CATEGORIES.includes(parsed.data.category as never)) {
    return { ok: false, error: "Pick a valid category" };
  }
  if (parsed.data.reservationDeadline > parsed.data.date) {
    return { ok: false, error: "Reservation deadline must be on or before the event date" };
  }

  await connectDB();
  const event = await Event.create({
    ...parsed.data,
    category: parsed.data.category as (typeof EVENT_CATEGORIES)[number],
    slug: slugify(parsed.data.title),
    organizerId: user.id,
    status: "pending",
  });
  redirect(`/events/${event.slug}`);
}
