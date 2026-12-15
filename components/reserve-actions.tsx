"use client";

import { useActionState } from "react";
import { reserveSpot, cancelReservation, submitMpesaCode } from "@/lib/actions/reservations";

type SimpleState = { error?: string };

export function ReserveButton({ eventId }: { eventId: string }) {
  const [state, action, pending] = useActionState<SimpleState>(async () => {
    const res = await reserveSpot(eventId);
    return { error: res.ok ? undefined : res.error };
  }, {});
  return (
    <div>
      <form action={action}>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {pending ? "Reserving…" : "Reserve my spot"}
        </button>
      </form>
      {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
    </div>
  );
}

export function CancelButton({ reservationId }: { reservationId: string }) {
  const [state, action, pending] = useActionState<SimpleState>(async () => {
    const res = await cancelReservation(reservationId);
    return { error: res.ok ? undefined : res.error };
  }, {});
  return (
    <div>
      <form action={action}>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full border border-red-200 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
        >
          {pending ? "Cancelling…" : "Cancel reservation"}
        </button>
      </form>
      {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
    </div>
  );
}

export function MpesaForm({ reservationId }: { reservationId: string }) {
  const [state, action, pending] = useActionState(submitMpesaCode, { ok: false } as {
    ok: boolean;
    error?: string;
    message?: string;
  });
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="reservationId" value={reservationId} />
      <label className="block text-sm font-medium">
        M-Pesa transaction code
        <input
          name="mpesaCode"
          required
          placeholder="e.g. QK7A2B9C1D"
          maxLength={12}
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm uppercase outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
        />
      </label>
      {state.ok && state.message && (
        <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">{state.message}</p>
      )}
      {!state.ok && state.error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit for verification"}
      </button>
    </form>
  );
}
