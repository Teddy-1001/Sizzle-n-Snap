"use client";

import { useActionState } from "react";
import { createEvent, updateEvent } from "@/lib/actions/admin";
import { submitEvent } from "@/lib/actions/events";
import { EVENT_CATEGORIES } from "@/lib/constants";
import CoverUpload from "@/components/cover-upload";

const input =
  "mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

function toDateInput(d?: string | Date) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function EventForm({
  event,
  mode = "admin",
  uploadEnabled = false,
}: {
  /** mode: "admin" publishes immediately; "member" submits for admin review. */
  mode?: "member" | "admin";
  uploadEnabled?: boolean;
  event?: {
    id: string;
    title: string;
    description: string;
    coverImage: string;
    category: string;
    date: string | Date;
    startTime: string;
    endTime: string;
    venue: string;
    location: string;
    contributionAmount: number;
    capacity: number;
    reservationDeadline: string | Date;
    visibility: string;
  };
}) {
  const action = event ? updateEvent : mode === "admin" ? createEvent : submitEvent;
  const [state, formAction, pending] = useActionState(action, { ok: false } as {
    ok: boolean;
    error?: string;
    message?: string;
  });

  return (
    <form action={formAction} className="space-y-4">
      {event && <input type="hidden" name="eventId" value={event.id} />}
      <label className="block text-sm font-medium">
        Title
        <input name="title" required defaultValue={event?.title} className={input} />
      </label>
      <label className="block text-sm font-medium">
        Description
        <textarea
          name="description"
          rows={4}
          defaultValue={event?.description}
          className={input}
          placeholder="What's the vibe? What should people bring?"
        />
      </label>
      <CoverUpload defaultValue={event?.coverImage} uploadEnabled={uploadEnabled} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Category
          <select name="category" required defaultValue={event?.category ?? ""} className={input}>
            <option value="" disabled>
              Pick one
            </option>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Visibility
          <select name="visibility" defaultValue={event?.visibility ?? "public"} className={input}>
            <option value="public">Public</option>
            <option value="members">Members only</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Date
          <input name="date" type="date" required defaultValue={toDateInput(event?.date)} className={input} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Starts
            <input name="startTime" type="time" defaultValue={event?.startTime} className={input} />
          </label>
          <label className="block text-sm font-medium">
            Ends
            <input name="endTime" type="time" defaultValue={event?.endTime} className={input} />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Venue
          <input name="venue" required defaultValue={event?.venue} placeholder="e.g. Central Park" className={input} />
        </label>
        <label className="block text-sm font-medium">
          Location details
          <input
            name="location"
            defaultValue={event?.location}
            placeholder="e.g. near the main gate"
            className={input}
          />
        </label>
        <label className="block text-sm font-medium">
          Contribution (KES)
          <input
            name="contributionAmount"
            type="number"
            min="0"
            required
            defaultValue={event?.contributionAmount}
            className={input}
          />
        </label>
        <label className="block text-sm font-medium">
          Capacity
          <input name="capacity" type="number" min="1" required defaultValue={event?.capacity} className={input} />
        </label>
        <label className="block text-sm font-medium">
          Reservation deadline
          <input
            name="reservationDeadline"
            type="date"
            required
            defaultValue={toDateInput(event?.reservationDeadline)}
            className={input}
          />
        </label>
      </div>
      {state.ok && state.message && (
        <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">{state.message}</p>
      )}
      {!state.ok && state.error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
      >
        {pending
          ? "Saving…"
          : event
            ? "Save changes"
            : mode === "member"
              ? "Submit for review"
              : "Create event"}
      </button>
      {mode === "member" && !event && (
        <p className="text-xs text-zinc-500">
          Your hangout goes live once an organizer reviews and approves it.
        </p>
      )}
    </form>
  );
}
