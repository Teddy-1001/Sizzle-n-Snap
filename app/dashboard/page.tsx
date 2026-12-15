import type { Metadata } from "next";
import Link from "next/link";
import Badge from "@/components/badge";
import { MpesaForm, CancelButton } from "@/components/reserve-actions";
import { requireUser } from "@/lib/auth/dal";
import {
  getMyReservations,
  getMyEvents,
  type DashboardReservation,
} from "@/lib/queries";
import { formatDate, formatKES, daysUntil, startOfToday } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

function Row({ r, children }: { r: DashboardReservation; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-orange-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <Link
          href={r.event ? `/events/${r.event.slug}` : "#"}
          className="font-medium hover:text-orange-700"
        >
          {r.event?.title ?? "Event removed"}
        </Link>
        <p className="text-sm text-zinc-500">
          {r.event ? formatDate(r.event.date) : ""}
          {r.event ? ` · ${formatKES(r.event.contributionAmount)}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [reservations, myEvents] = await Promise.all([
    getMyReservations(user.id),
    getMyEvents(user.id),
  ]);

  const upcoming = reservations.filter(
    (r) =>
      r.status !== "cancelled" && r.event && new Date(r.event.date) >= startOfToday()
  );
  const actionNeeded = upcoming.filter(
    (r) =>
      r.status === "confirmed" &&
      (r.event?.contributionAmount ?? 0) > 0 &&
      (!r.payment || r.payment.status === "rejected")
  );
  const awaitingVerification = upcoming.filter((r) => r.payment?.status === "submitted");
  const past = reservations.filter(
    (r) => r.status !== "cancelled" && r.event && new Date(r.event.date) < startOfToday()
  );
  const cancelled = reservations.filter((r) => r.status === "cancelled");
  const totalContributed = reservations
    .filter((r) => r.payment?.status === "verified")
    .reduce((sum, r) => sum + (r.event?.contributionAmount ?? 0), 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Hey, {user.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {upcoming.length} upcoming · {past.length} attended ·{" "}
            {formatKES(totalContributed)} contributed
          </p>
        </div>
        <Link
          href="/events"
          className="rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          Find a hangout
        </Link>
      </div>

      {actionNeeded.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold text-amber-800">Action needed — payment</h2>
          <div className="space-y-3">
            {actionNeeded.map((r) => (
              <div key={r.id} className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link href={`/events/${r.event!.slug}`} className="font-medium hover:underline">
                      {r.event!.title}
                    </Link>
                    <p className="text-sm text-zinc-600">
                      {formatKES(r.event!.contributionAmount)} due ·{" "}
                      {daysUntil(r.event!.date) === 0
                        ? "today"
                        : `${daysUntil(r.event!.date)} days to go`}
                    </p>
                    {r.payment?.status === "rejected" && (
                      <p className="mt-1 text-sm text-red-600">Last submission was rejected.</p>
                    )}
                  </div>
                  <CancelButton reservationId={r.id} />
                </div>
                <div className="mt-3 max-w-sm">
                  <MpesaForm reservationId={r.id} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 font-semibold">Upcoming hangouts</h2>
        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-200 p-8 text-center text-sm text-zinc-500">
            Nothing booked yet — find your next hangout on the{" "}
            <Link href="/events" className="text-orange-700 hover:underline">events page</Link>.
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((r) => (
              <Row key={r.id} r={r}>
                {r.status === "waitlisted" ? (
                  <Badge tone="amber">Waitlist #{r.waitlistPosition}</Badge>
                ) : r.payment?.status === "verified" ? (
                  <Badge tone="green">Verified</Badge>
                ) : r.payment?.status === "submitted" ? (
                  <Badge tone="amber">Verifying</Badge>
                ) : (r.event?.contributionAmount ?? 0) > 0 ? (
                  <Badge tone="zinc">Unpaid</Badge>
                ) : (
                  <Badge tone="green">Confirmed</Badge>
                )}
                <CancelButton reservationId={r.id} />
              </Row>
            ))}
          </div>
        )}
      </section>

      {awaitingVerification.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">Payments being verified</h2>
          <div className="space-y-3">
            {awaitingVerification.map((r) => (
              <Row key={r.id} r={r}>
                <Badge tone="amber">
                  <span className="font-mono">{r.payment!.mpesaCode}</span>
                </Badge>
              </Row>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Hangouts I&apos;m hosting</h2>
          <Link href="/events/new" className="text-sm font-medium text-orange-700 hover:underline">
            + Submit a hangout
          </Link>
        </div>
        {myEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-200 p-8 text-center text-sm text-zinc-500">
            You haven&apos;t hosted anything yet.{" "}
            <Link href="/events/new" className="text-orange-700 hover:underline">
              Submit your first hangout
            </Link>{" "}
            — an organizer reviews it before it goes live.
          </div>
        ) : (
          <div className="space-y-3">
            {myEvents.map((e) => (
              <div
                key={e.id}
                className="flex flex-col gap-2 rounded-2xl border border-orange-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <Link href={`/events/${e.slug}`} className="font-medium hover:text-orange-700">
                    {e.title}
                  </Link>
                  <p className="text-sm text-zinc-500">
                    {formatDate(e.date)} · {e.confirmedCount}/{e.capacity} reserved
                  </p>
                  {e.status === "rejected" && e.reviewNote && (
                    <p className="mt-1 text-sm text-red-600">Rejected: {e.reviewNote}</p>
                  )}
                </div>
                <Badge
                  tone={
                    e.status === "published"
                      ? "green"
                      : e.status === "pending"
                        ? "amber"
                        : e.status === "rejected" || e.status === "cancelled"
                          ? "red"
                          : "zinc"
                  }
                >
                  {e.status === "pending" ? "Awaiting review" : e.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">Hangout history</h2>
          <div className="space-y-3">
            {past.map((r) => (
              <Row key={r.id} r={r}>
                <Badge tone="zinc">Attended</Badge>
              </Row>
            ))}
          </div>
        </section>
      )}

      {cancelled.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-sm text-zinc-500">
            {cancelled.length} cancelled reservation{cancelled.length === 1 ? "" : "s"}
          </summary>
          <div className="mt-3 space-y-3">
            {cancelled.map((r) => (
              <Row key={r.id} r={r}>
                <Badge tone="zinc">Cancelled</Badge>
              </Row>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
