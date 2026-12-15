import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Badge from "@/components/badge";
import ReserveSection from "@/components/reserve-section";
import {
  getEventBySlug,
  getMyReservation,
  getPaymentForReservation,
  getOrganizerName,
  getEventAttendees,
} from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth/dal";
import { formatDate, formatKES, startOfToday } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  return { title: event?.title ?? "Event" };
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  const user = await getCurrentUser();
  if (!event) notFound();

  const isOrganizer = !!user && event.organizerId.toString() === user.id;
  const isAdmin = user?.role === "admin";

  // Unpublished events are only visible to their organizer and admins.
  if (["draft", "pending", "rejected"].includes(event.status) && !isOrganizer && !isAdmin) {
    notFound();
  }
  if (event.visibility === "members" && !user) {
    redirect(`/login?next=${encodeURIComponent(`/events/${slug}`)}`);
  }

  const organizer = await getOrganizerName(event.organizerId);
  const reservationDoc = user ? await getMyReservation(event._id.toString(), user.id) : null;
  const paymentDoc = reservationDoc
    ? await getPaymentForReservation(reservationDoc._id.toString())
    : null;
  const attendees = isOrganizer || isAdmin ? await getEventAttendees(event._id.toString()) : null;

  const now = new Date();
  const isPast = new Date(event.date) < startOfToday();
  const reservationsOpen =
    event.status === "published" && new Date(event.reservationDeadline) > now && !isPast;
  const isFull = event.confirmedCount >= event.capacity;
  const remaining = Math.max(0, event.capacity - event.confirmedCount);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {event.status === "pending" && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800">
          This hangout is awaiting review by an organizer — it isn&apos;t public yet.
        </div>
      )}
      {event.status === "rejected" && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
          This submission was rejected.
          {event.reviewNote ? ` Reason: ${event.reviewNote}` : ""}
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl bg-orange-100">
            {event.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.coverImage} alt="" className="h-64 w-full object-cover" />
            ) : (
              <div className="flex h-64 items-center justify-center text-6xl">🔥</div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge tone="orange">{event.category}</Badge>
            {event.status === "cancelled" && <Badge tone="red">Cancelled</Badge>}
            {isPast && <Badge tone="zinc">Past event</Badge>}
            {!isPast && isFull && <Badge tone="red">Full · waitlist open</Badge>}
            {event.visibility === "members" && <Badge tone="blue">Members only</Badge>}
            {isOrganizer && <Badge tone="blue">Your event</Badge>}
          </div>

          <h1 className="mt-3 text-3xl font-bold">{event.title}</h1>

          <dl className="mt-4 grid gap-3 rounded-2xl border border-orange-100 bg-white p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-zinc-500">Date</dt>
              <dd className="font-medium">
                {formatDate(event.date)}
                {event.startTime && ` · ${event.startTime}`}
                {event.endTime && `–${event.endTime}`}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Venue</dt>
              <dd className="font-medium">
                {event.venue}
                {event.location ? `, ${event.location}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Contribution</dt>
              <dd className="font-medium">{formatKES(event.contributionAmount)}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Spots</dt>
              <dd className="font-medium">
                {event.confirmedCount}/{event.capacity} reserved
                {event.waitlistCount > 0 && ` · ${event.waitlistCount} waitlisted`}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Reservation deadline</dt>
              <dd className="font-medium">{formatDate(event.reservationDeadline)}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Organized by</dt>
              <dd className="font-medium">{organizer}</dd>
            </div>
          </dl>

          {event.description && (
            <div className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-zinc-700">
              {event.description}
            </div>
          )}

          {attendees && (
            <section className="mt-8">
              <h2 className="mb-3 font-semibold">
                Attendees ({attendees.filter((a) => a.status === "confirmed").length})
              </h2>
              <div className="space-y-2">
                {attendees.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-orange-200 p-6 text-center text-sm text-zinc-500">
                    No one has reserved yet.
                  </p>
                )}
                {attendees.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-orange-100 bg-white px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-orange-100 font-semibold text-orange-700">
                        {a.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.avatarUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          a.name.charAt(0).toUpperCase()
                        )}
                      </span>
                      <span>
                        <span className="font-medium">{a.name}</span>
                        <span className="ml-2 text-xs text-zinc-500">@{a.username}</span>
                      </span>
                    </div>
                    <Badge tone={a.status === "confirmed" ? "green" : "amber"}>
                      {a.status === "waitlisted" ? `#${a.waitlistPosition}` : a.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div>
          <ReserveSection
            eventId={event._id.toString()}
            signedIn={!!user}
            reservationsOpen={reservationsOpen}
            isFull={isFull}
            isPast={isPast}
            contributionAmount={event.contributionAmount}
            reservation={
              reservationDoc && reservationDoc.status !== "cancelled"
                ? {
                    id: reservationDoc._id.toString(),
                    status: reservationDoc.status,
                    waitlistPosition: reservationDoc.waitlistPosition,
                  }
                : null
            }
            payment={
              paymentDoc
                ? {
                    status: paymentDoc.status,
                    mpesaCode: paymentDoc.mpesaCode,
                    rejectionReason: paymentDoc.rejectionReason,
                  }
                : null
            }
          />
          {isAdmin && (
            <a
              href={`/admin/events/${event._id.toString()}/edit`}
              className="mt-4 block text-center text-sm text-orange-700 hover:underline"
            >
              Edit this event (admin)
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
