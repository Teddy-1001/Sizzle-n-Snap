import type { Metadata } from "next";
import EventForm from "@/components/event-form";
import { requireUser } from "@/lib/auth/dal";
import { uploadConfigured } from "@/lib/upload";

export const metadata: Metadata = { title: "Host a hangout" };

export default async function NewEventPage() {
  await requireUser("/events/new");
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">Host a hangout</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-600">
        Plan a cookout, pool day, game night — anything. An organizer reviews it
        before it goes live.
      </p>
      <EventForm mode="member" uploadEnabled={uploadConfigured()} />
    </div>
  );
}
