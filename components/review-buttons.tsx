"use client";

import { useActionState, useState, useTransition } from "react";
import { approveEvent, rejectEvent } from "@/lib/actions/admin";

export function ApproveButton({ eventId }: { eventId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await approveEvent(eventId);
            if (!res.ok) setError(res.error ?? "Failed");
          })
        }
        className="rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
      >
        {pending ? "…" : "Approve"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}

export function RejectEventForm({ eventId }: { eventId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(rejectEvent, { ok: false } as {
    ok: boolean;
    error?: string;
  });
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
      >
        Reject
      </button>
    );
  }
  return (
    <form action={action} className="flex items-center gap-1">
      <input type="hidden" name="eventId" value={eventId} />
      <input
        name="note"
        placeholder="Reason (optional)"
        className="w-36 rounded-lg border border-zinc-300 px-2 py-1 text-xs"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
      >
        {pending ? "…" : "Confirm"}
      </button>
      {!state.ok && state.error && <span className="text-xs text-red-600">{state.error}</span>}
    </form>
  );
}
