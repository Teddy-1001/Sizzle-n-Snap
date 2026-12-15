import type { Metadata } from "next";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import Event from "@/lib/models/Event";
import Badge from "@/components/badge";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Admin · Events" };

export default async function AdminEventsPage() {
  await connectDB();
  const events = await Event.find().sort({ date: -1 }).limit(200).lean();

  return (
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
                      : e.status === "cancelled"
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
  );
}
