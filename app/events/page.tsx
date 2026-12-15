import type { Metadata } from "next";
import Link from "next/link";
import EventCard from "@/components/event-card";
import EventFilters from "@/components/event-filters";
import Pagination from "@/components/pagination";
import { listUpcomingEvents } from "@/lib/queries";
import { getSessionClaims } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Hangouts" };

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; availability?: string; page?: string }>;
}) {
  const { category, availability, page } = await searchParams;
  const session = await getSessionClaims();
  const { events, total, page: current, pages } = await listUpcomingEvents(
    {
      category,
      availability: availability === "open" || availability === "full" ? availability : undefined,
      page: Number(page) || 1,
    },
    !!session
  );

  const filterParams: Record<string, string> = {};
  if (category) filterParams.category = category;
  if (availability) filterParams.availability = availability;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Upcoming hangouts</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {total} event{total === 1 ? "" : "s"} ·{" "}
            <Link href="/events/past" className="text-orange-700 hover:underline">
              Browse past events →
            </Link>
          </p>
        </div>
        <EventFilters category={category} availability={availability} />
      </div>

      {events.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-orange-200 p-12 text-center">
          <p className="text-lg font-medium">No hangouts match those filters</p>
          <p className="mt-1 text-sm text-zinc-500">Try clearing the filters or check back soon.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}
      <Pagination page={current} pages={pages} basePath="/events" params={filterParams} />
    </div>
  );
}
