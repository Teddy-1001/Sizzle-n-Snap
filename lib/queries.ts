import "server-only";
import { connectDB } from "@/lib/db";
import Event, { type EventDoc } from "@/lib/models/Event";
import Reservation, { type ReservationDoc } from "@/lib/models/Reservation";
import Payment, { type PaymentDoc } from "@/lib/models/Payment";
import User from "@/lib/models/User";
import { startOfToday } from "@/lib/format";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/constants";

export const PAGE_SIZE = 12;

export type EventCard = {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  category: string;
  date: string;
  startTime: string;
  venue: string;
  location: string;
  contributionAmount: number;
  capacity: number;
  confirmedCount: number;
  waitlistCount: number;
  reservationDeadline: string;
  status: string;
};

type LeanEvent = Omit<EventDoc, "date" | "reservationDeadline"> & {
  date: Date;
  reservationDeadline: Date;
};

export function toEventCard(doc: LeanEvent): EventCard {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    coverImage: doc.coverImage,
    category: doc.category,
    date: doc.date.toISOString(),
    startTime: doc.startTime,
    venue: doc.venue,
    location: doc.location,
    contributionAmount: doc.contributionAmount,
    capacity: doc.capacity,
    confirmedCount: doc.confirmedCount,
    waitlistCount: doc.waitlistCount,
    reservationDeadline: doc.reservationDeadline.toISOString(),
    status: doc.status,
  };
}

export type EventFilters = {
  category?: string;
  availability?: "open" | "full";
  page?: number;
};

/** Upcoming published events. Members-only events are excluded for signed-out visitors. */
export async function listUpcomingEvents(
  filters: EventFilters,
  signedIn: boolean
): Promise<{ events: EventCard[]; total: number; page: number; pages: number }> {
  await connectDB();
  const page = Math.max(1, filters.page ?? 1);
  const query: Record<string, unknown> = {
    status: "published",
    date: { $gte: startOfToday() },
  };
  if (!signedIn) query.visibility = "public";
  if (filters.category && (EVENT_CATEGORIES as readonly string[]).includes(filters.category)) {
    query.category = filters.category as EventCategory;
  }
  if (filters.availability === "open") {
    query.$expr = { $lt: ["$confirmedCount", "$capacity"] };
  } else if (filters.availability === "full") {
    query.$expr = { $gte: ["$confirmedCount", "$capacity"] };
  }

  const [docs, total] = await Promise.all([
    Event.find(query).sort({ date: 1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Event.countDocuments(query),
  ]);

  return {
    events: docs.map((d) => toEventCard(d as LeanEvent)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function listPastEvents(
  page: number,
  signedIn: boolean
): Promise<{ events: EventCard[]; total: number; page: number; pages: number }> {
  await connectDB();
  const query: Record<string, unknown> = {
    status: { $in: ["published", "completed"] },
    date: { $lt: startOfToday() },
  };
  if (!signedIn) query.visibility = "public";
  const [docs, total] = await Promise.all([
    Event.find(query).sort({ date: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Event.countDocuments(query),
  ]);
  return {
    events: docs.map((d) => toEventCard(d as LeanEvent)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getEventBySlug(slug: string): Promise<EventDoc | null> {
  await connectDB();
  const doc = await Event.findOne({ slug }).lean();
  return doc as EventDoc | null;
}

/** The member's reservation for an event (any status). */
export async function getMyReservation(
  eventId: string,
  userId: string
): Promise<ReservationDoc | null> {
  await connectDB();
  const doc = await Reservation.findOne({ eventId, userId }).lean();
  return doc as ReservationDoc | null;
}

export async function getPaymentForReservation(
  reservationId: string
): Promise<PaymentDoc | null> {
  await connectDB();
  const doc = await Payment.findOne({ reservationId }).lean();
  return doc as PaymentDoc | null;
}

export type DashboardReservation = {
  id: string;
  status: string;
  reservedAt: string;
  waitlistPosition: number | null;
  event: EventCard | null;
  payment: { status: string; mpesaCode: string; submittedAt: string } | null;
};

/** All reservations for a member, with event + payment context. */
export async function getMyReservations(userId: string): Promise<DashboardReservation[]> {
  await connectDB();
  const docs = await Reservation.find({ userId })
    .sort({ createdAt: -1 })
    .populate("eventId")
    .lean();
  const reservationIds = docs.map((d) => d._id);
  const payments = await Payment.find({ reservationId: { $in: reservationIds } }).lean();
  const paymentByReservation = new Map(payments.map((p) => [p.reservationId.toString(), p]));

  return docs.map((d) => {
    const event = d.eventId as unknown as LeanEvent | null;
    const payment = paymentByReservation.get(d._id.toString());
    return {
      id: d._id.toString(),
      status: d.status,
      reservedAt: d.reservedAt.toISOString(),
      waitlistPosition: d.waitlistPosition ?? null,
      event: event ? toEventCard(event) : null,
      payment: payment
        ? {
            status: payment.status,
            mpesaCode: payment.mpesaCode,
            submittedAt: payment.submittedAt.toISOString(),
          }
        : null,
    };
  });
}

export async function getPendingPayments(): Promise<
  Array<{
    id: string;
    mpesaCode: string;
    amount: number;
    status: string;
    submittedAt: string;
    memberName: string;
    memberEmail: string;
    eventTitle: string;
    eventSlug: string;
    rejectionReason: string;
  }>
> {
  await connectDB();
  const docs = await Payment.find()
    .sort({ status: 1, submittedAt: -1 })
    .limit(100)
    .populate("userId", "name email")
    .populate("eventId", "title slug")
    .lean();
  return docs.map((p) => {
    const u = p.userId as unknown as { name?: string; email?: string } | null;
    const e = p.eventId as unknown as { title?: string; slug?: string } | null;
    return {
      id: p._id.toString(),
      mpesaCode: p.mpesaCode,
      amount: p.amount,
      status: p.status,
      submittedAt: p.submittedAt.toISOString(),
      memberName: u?.name ?? "—",
      memberEmail: u?.email ?? "—",
      eventTitle: e?.title ?? "—",
      eventSlug: e?.slug ?? "",
      rejectionReason: p.rejectionReason,
    };
  });
}

export async function getPendingEvents(): Promise<
  Array<EventCard & { organizerName: string; createdAt: string }>
> {
  await connectDB();
  const docs = await Event.find({ status: "pending" })
    .sort({ createdAt: 1 })
    .populate("organizerId", "name username")
    .lean();
  return docs.map((d) => {
    const o = d.organizerId as unknown as { name?: string; username?: string } | null;
    return {
      ...toEventCard(d as LeanEvent),
      organizerName: o?.name ?? "—",
      createdAt: d.createdAt.toISOString(),
    };
  });
}

/** Events a member submitted (any review status) — for the dashboard. */
export async function getMyEvents(userId: string): Promise<
  Array<
    EventCard & { reviewNote: string }
  >
> {
  await connectDB();
  const docs = await Event.find({ organizerId: userId }).sort({ createdAt: -1 }).lean();
  return docs.map((d) => ({ ...toEventCard(d as LeanEvent), reviewNote: d.reviewNote }));
}

/** Attendee list for an event — caller must verify authorization (organizer or admin). */
export async function getEventAttendees(eventId: string): Promise<
  Array<{
    id: string;
    name: string;
    username: string;
    avatarUrl: string;
    status: string;
    waitlistPosition: number | null;
    reservedAt: string;
  }>
> {
  await connectDB();
  const docs = await Reservation.find({ eventId, status: { $ne: "cancelled" } })
    .sort({ createdAt: 1 })
    .populate("userId", "name username avatarUrl")
    .lean();
  return docs.map((r) => {
    const u = r.userId as unknown as {
      name?: string;
      username?: string;
      avatarUrl?: string;
    } | null;
    return {
      id: r._id.toString(),
      name: u?.name ?? "—",
      username: u?.username ?? "—",
      avatarUrl: u?.avatarUrl ?? "",
      status: r.status,
      waitlistPosition: r.waitlistPosition ?? null,
      reservedAt: r.reservedAt.toISOString(),
    };
  });
}

export async function getOrganizerName(organizerId: unknown): Promise<string> {
  await connectDB();
  const doc = await User.findById(organizerId).select("name").lean();
  return doc?.name ?? "Sizzle-n-Snap crew";
}
