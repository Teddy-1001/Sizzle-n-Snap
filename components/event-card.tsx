import Link from "next/link";
import { formatDate, formatKES, daysUntil } from "@/lib/format";
import type { EventCard as EventCardData } from "@/lib/queries";
import Badge from "@/components/badge";

export default function EventCard({ event, past }: { event: EventCardData; past?: boolean }) {
  const remaining = event.capacity - event.confirmedCount;
  const full = remaining <= 0;
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-40 w-full bg-orange-100">
        {event.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.coverImage} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🔥</div>
        )}
        <span className="absolute left-3 top-3">
          <Badge tone="orange">{event.category}</Badge>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold group-hover:text-orange-700">{event.title}</h3>
        <p className="text-sm text-zinc-600">
          {formatDate(event.date)}
          {event.startTime ? ` · ${event.startTime}` : ""} · {event.venue}
        </p>
        <div className="mt-auto flex items-center justify-between pt-1 text-sm">
          <span className="font-semibold text-orange-700">{formatKES(event.contributionAmount)}</span>
          {past ? (
            <Badge tone="zinc">Past</Badge>
          ) : full ? (
            <Badge tone="red">Full{event.waitlistCount > 0 ? ` · +${event.waitlistCount} waiting` : ""}</Badge>
          ) : (
            <Badge tone="green">
              {remaining} spot{remaining === 1 ? "" : "s"} left
            </Badge>
          )}
        </div>
        {!past && !full && daysUntil(event.date) <= 7 && (
          <p className="text-xs font-medium text-amber-700">
            {daysUntil(event.date) === 0 ? "Happening today" : `${daysUntil(event.date)} days to go`}
          </p>
        )}
      </div>
    </Link>
  );
}
