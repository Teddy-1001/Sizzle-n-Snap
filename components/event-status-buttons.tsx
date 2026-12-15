"use client";

import { useTransition, useState } from "react";
import { setEventStatus } from "@/lib/actions/admin";
import { EVENT_STATUSES } from "@/lib/constants";

export default function EventStatusButtons({
  eventId,
  current,
}: {
  eventId: string;
  current: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-orange-100 pt-4">
      <span className="text-sm text-zinc-500">Status:</span>
      {EVENT_STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending || s === current}
          onClick={() =>
            startTransition(async () => {
              const res = await setEventStatus(eventId, s);
              setMessage(res.ok ? (res.message ?? "Done") : (res.error ?? "Failed"));
            })
          }
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize disabled:opacity-40 ${
            s === current ? "bg-zinc-900 text-white" : "border border-zinc-300 hover:bg-orange-50"
          }`}
        >
          {s}
        </button>
      ))}
      {message && <span className="text-xs text-zinc-500">{message}</span>}
    </div>
  );
}
