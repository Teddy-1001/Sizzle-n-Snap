"use client";

import { useActionState, useState } from "react";
import { useTransition } from "react";
import { verifyPayment, rejectPayment } from "@/lib/actions/admin";

type Payment = {
  id: string;
  mpesaCode: string;
  amount: number;
  status: string;
  submittedAt: string;
  memberName: string;
  memberEmail: string;
  eventTitle: string;
  rejectionReason: string;
};

export function VerifyButton({ paymentId }: { paymentId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await verifyPayment(paymentId);
            if (!res.ok) setError(res.error ?? "Failed");
          })
        }
        className="rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
      >
        {pending ? "…" : "Verify"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}

export function RejectForm({ paymentId }: { paymentId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(rejectPayment, { ok: false } as {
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
      <input type="hidden" name="paymentId" value={paymentId} />
      <input
        name="reason"
        required
        placeholder="Reason"
        className="w-32 rounded-lg border border-zinc-300 px-2 py-1 text-xs"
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

export default function PaymentsTable({ payments }: { payments: Payment[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-orange-100 text-xs uppercase text-zinc-500">
          <tr>
            <th className="px-4 py-3">M-Pesa code</th>
            <th className="px-4 py-3">Member</th>
            <th className="px-4 py-3">Event</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Submitted</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-orange-50">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-mono">{p.mpesaCode}</td>
              <td className="px-4 py-3">
                {p.memberName}
                <span className="block text-xs text-zinc-500">{p.memberEmail}</span>
              </td>
              <td className="px-4 py-3">{p.eventTitle}</td>
              <td className="px-4 py-3">KES {p.amount.toLocaleString()}</td>
              <td className="px-4 py-3 text-zinc-500">
                {new Date(p.submittedAt).toLocaleDateString("en-KE")}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    p.status === "verified"
                      ? "bg-green-100 text-green-800"
                      : p.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : p.status === "refunded"
                          ? "bg-zinc-100 text-zinc-600"
                          : "bg-amber-100 text-amber-800"
                  }`}
                  title={p.rejectionReason || undefined}
                >
                  {p.status}
                </span>
              </td>
              <td className="px-4 py-3">
                {p.status === "submitted" && (
                  <span className="flex items-center gap-2">
                    <VerifyButton paymentId={p.id} />
                    <RejectForm paymentId={p.id} />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
