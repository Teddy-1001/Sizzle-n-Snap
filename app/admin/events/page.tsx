import type { Metadata } from "next";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Event from "@/lib/models/Event";
import Badge from "@/components/badge";
import { ApproveButton, RejectEventForm } from "@/components/review-buttons";
import { getPendingEvents } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Events" };

export default async function AdminEventsPage() {
  const pending = await getPendingEvents();
  await connectDB();
  const events = await Event.find({ status: { $ne: "pending" } })
    .sort({ date: -1 })
    .limit(200)
    .lean();

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-semibold">
          Pending review {pending.length > 0 && `(${pending.length})`}
        </h2>
        {pending.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-orange-200 p-6 text-center text-sm text-zinc-500">
            No submissions waiting for review.
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-4"
              >
                <div>
                  <Link href={`/events/${e.slug}`} className="font-medium hover:underline">
                    {e.title}
                  </Link>
                  <p className="text-sm text-zinc-600">
                    {formatDate(e.date)} · {e.venue} · by {e.organizerName} · KES{" "}
                    {e.contributionAmount.toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ApproveButton eventId={e.id} />
                  <RejectEventForm eventId={e.id} />
                  <Link
                    href={`/admin/events/${e.id}/edit`}
                    className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium hover:bg-white"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold">All events</h2>
        <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-orange-100 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Reserved</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {events.map((e) => (
                <tr key={e._id.toString()}>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/events/${e.slug}`} className="hover:text-orange-700">
                      {e.title}
                    </Link>
                    <span className="block text-xs text-zinc-500">{e.category}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{formatDate(e.date)}</td>
                  <td className="px-4 py-3">
                    {e.confirmedCount}/{e.capacity}
                    {e.waitlistCount > 0 && ` (+${e.waitlistCount})`}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        e.status === "published"
                          ? "green"
                          : e.status === "cancelled" || e.status === "rejected"
                            ? "red"
                            : "zinc"
                      }
                    >
                      {e.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/events/${e._id.toString()}/edit`}
                      className="text-sm font-medium text-orange-700 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && (
            <p className="p-8 text-center text-sm text-zinc-500">No events yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
