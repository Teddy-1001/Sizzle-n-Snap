import type { Metadata } from "next";
import Link from "next/link";
import EventCard from "@/components/event-card";
import Pagination from "@/components/pagination";
import { listPastEvents } from "@/lib/queries";
import { getSessionClaims } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Past hangouts" };

export default async function PastEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const session = await getSessionClaims();
  const { events, total, page: current, pages } = await listPastEvents(
    Number(page) || 1,
    !!session
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Past hangouts</h1>
      <p className="mt-1 text-sm text-zinc-600">
        {total} event{total === 1 ? "" : "s"} in the archive ·{" "}
        <Link href="/events" className="text-orange-700 hover:underline">
          ← Upcoming hangouts
        </Link>
      </p>
      {events.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-orange-200 p-12 text-center">
          <p className="text-lg font-medium">No past events yet</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <EventCard key={e.id} event={e} past />
          ))}
        </div>
      )}
      <Pagination page={current} pages={pages} basePath="/events/past" />
    </div>
  );
}
