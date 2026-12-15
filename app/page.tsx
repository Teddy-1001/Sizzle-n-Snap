import Link from "next/link";
import EventCard from "@/components/event-card";
import { listUpcomingEvents } from "@/lib/queries";
import { getSessionClaims } from "@/lib/auth/dal";

export default async function Home() {
  const session = await getSessionClaims();
  const { events } = await listUpcomingEvents({ page: 1 }, !!session);
  const featured = events.slice(0, 6);

  return (
    <div>
      <section className="border-b border-orange-100 bg-gradient-to-b from-orange-50 to-background">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Campus hangouts, done properly
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find your people. <span className="text-orange-600">Sizzle</span> the day,{" "}
            <span className="text-orange-600">Snap</span> the memory.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600">
            Cookouts, pool days, game nights, road trips — discover hangouts, reserve
            your spot, chip in, and relive it all after.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              href="/events"
              className="rounded-full bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Browse hangouts
            </Link>
            {!session && (
              <Link
                href="/register"
                className="rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold hover:bg-white"
              >
                Join the community
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Coming up</h2>
          <Link href="/events" className="text-sm font-medium text-orange-700 hover:underline">
            See all →
          </Link>
        </div>
        {featured.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-orange-200 p-12 text-center">
            <p className="text-lg font-medium">Nothing scheduled yet</p>
            <p className="mt-1 text-sm text-zinc-500">
              The crew is planning the next hangout — check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </section>

      <section className="border-t border-orange-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-3">
          {[
            ["🎟️", "Reserve your spot", "Claim a place before the hangout fills up — waitlists kick in automatically."],
            ["💸", "Chip in easily", "Contribute via M-Pesa and submit your code. Organizers verify every payment."],
            ["📸", "Keep the memories", "Private event spaces for photos, videos and post-hangout vibes."],
          ].map(([icon, title, body]) => (
            <div key={title} className="rounded-2xl border border-orange-100 bg-background p-6">
              <div className="text-3xl">{icon}</div>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-zinc-600">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
