import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventForm from "@/components/event-form";
import EventStatusButtons from "@/components/event-status-buttons";
import { uploadConfigured } from "@/lib/upload";
import { connectDB } from "@/lib/db";
import Event from "@/lib/models/Event";
import { listEventReservations } from "@/lib/actions/admin";
import Badge from "@/components/badge";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Edit event" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();
  const event = await Event.findById(id).lean();
  if (!event) notFound();
  const reservations = await listEventReservations(id);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h2 className="mb-4 font-semibold">Edit: {event.title}</h2>
        <EventForm
          mode="admin"
          uploadEnabled={uploadConfigured()}
          event={{
            id: event._id.toString(),
            title: event.title,
            description: event.description,
            coverImage: event.coverImage,
            category: event.category,
            date: event.date,
            startTime: event.startTime,
            endTime: event.endTime,
            venue: event.venue,
            location: event.location,
            contributionAmount: event.contributionAmount,
            capacity: event.capacity,
            reservationDeadline: event.reservationDeadline,
            visibility: event.visibility,
          }}
        />
        <EventStatusButtons eventId={event._id.toString()} current={event.status} />
      </div>
      <div>
        <h2 className="mb-4 font-semibold">
          Reservations ({reservations.filter((r) => r.status !== "cancelled").length})
        </h2>
        <div className="max-h-[520px] space-y-2 overflow-y-auto">
          {reservations.length === 0 && (
            <p className="rounded-2xl border border-dashed border-orange-200 p-6 text-center text-sm text-zinc-500">
              No reservations yet.
            </p>
          )}
          {reservations.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border border-orange-100 bg-white px-4 py-2.5 text-sm"
            >
              <div>
                <span className="font-medium">{r.memberName}</span>
                <span className="ml-2 text-xs text-zinc-500">
                  @{r.memberUsername} · {formatDate(r.reservedAt)}
                </span>
              </div>
              <Badge
                tone={
                  r.status === "confirmed" ? "green" : r.status === "waitlisted" ? "amber" : "zinc"
                }
              >
                {r.status === "waitlisted" ? `#${r.waitlistPosition}` : r.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
