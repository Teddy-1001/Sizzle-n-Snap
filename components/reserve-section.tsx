import Link from "next/link";
import Badge from "@/components/badge";
import { formatKES } from "@/lib/format";
import { ReserveButton, CancelButton, MpesaForm } from "@/components/reserve-actions";
import type { ReservationDoc } from "@/lib/models/Reservation";
import type { PaymentDoc } from "@/lib/models/Payment";

function PaymentInstructions() {
  const paybill = process.env.MPESA_PAYBILL;
  const till = process.env.MPESA_TILL;
  const account = process.env.MPESA_ACCOUNT;
  const payee = process.env.MPESA_PAYEE_NAME;
  const configured = paybill || till;
  return (
    <div className="rounded-xl bg-orange-50 p-4 text-sm">
      <p className="font-semibold">How to pay (M-Pesa)</p>
      {configured ? (
        <ul className="mt-1 list-inside list-disc text-zinc-700">
          {till && <li>Buy Goods Till: <strong>{till}</strong></li>}
          {paybill && (
            <li>
              Paybill: <strong>{paybill}</strong>
              {account ? <> · Account: <strong>{account}</strong></> : null}
            </li>
          )}
          {payee && <li>Payee: {payee}</li>}
        </ul>
      ) : (
        <p className="mt-1 text-zinc-600">
          Payment details will be shared by the organizers. Pay via M-Pesa, then
          submit your transaction code below.
        </p>
      )}
    </div>
  );
}

function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { tone: "green" | "amber" | "red" | "zinc"; label: string }> = {
    submitted: { tone: "amber", label: "Payment submitted · awaiting verification" },
    verified: { tone: "green", label: "Payment verified" },
    rejected: { tone: "red", label: "Payment rejected" },
    refunded: { tone: "zinc", label: "Payment refunded" },
  };
  const s = map[status] ?? { tone: "zinc" as const, label: status };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export default function ReserveSection({
  eventId,
  signedIn,
  reservationsOpen,
  isFull,
  isPast,
  contributionAmount,
  reservation,
  payment,
}: {
  eventId: string;
  signedIn: boolean;
  reservationsOpen: boolean;
  isFull: boolean;
  isPast: boolean;
  contributionAmount: number;
  reservation: Pick<ReservationDoc, "status" | "waitlistPosition"> & { id: string } | null;
  payment: Pick<PaymentDoc, "status" | "mpesaCode" | "rejectionReason"> | null;
}) {
  const hasSpot = reservation?.status === "confirmed" || reservation?.status === "waitlisted";

  return (
    <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Your spot</h2>
        <span className="font-semibold text-orange-700">{formatKES(contributionAmount)}</span>
      </div>

      <div className="mt-4 space-y-4">
        {isPast ? (
          <p className="text-sm text-zinc-500">This hangout already happened.</p>
        ) : !reservationsOpen ? (
          <p className="text-sm text-zinc-500">Reservations are closed for this event.</p>
        ) : !signedIn ? (
          <Link
            href="/login?next=/events"
            className="block rounded-full bg-orange-600 px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-orange-700"
          >
            Log in to reserve
          </Link>
        ) : !hasSpot ? (
          <>
            {isFull ? (
              <p className="text-sm text-zinc-600">
                This hangout is full — reserve anyway to join the waitlist.
              </p>
            ) : null}
            <ReserveButton eventId={eventId} />
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              {reservation!.status === "confirmed" ? (
                <Badge tone="green">Spot confirmed</Badge>
              ) : (
                <Badge tone="amber">Waitlisted #{reservation!.waitlistPosition}</Badge>
              )}
              {payment && <PaymentStatusBadge status={payment.status} />}
            </div>

            {reservation!.status === "confirmed" && contributionAmount > 0 && (
              <>
                {(!payment || payment.status === "rejected") && (
                  <>
                    <PaymentInstructions />
                    {payment?.status === "rejected" && (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                        Rejected: {payment.rejectionReason || "No reason given"}. Please pay again
                        and submit the new code.
                      </p>
                    )}
                    <MpesaForm reservationId={reservation!.id} />
                  </>
                )}
                {payment?.status === "submitted" && (
                  <p className="text-sm text-zinc-600">
                    Code <span className="font-mono">{payment.mpesaCode}</span> is awaiting
                    verification by an organizer.
                  </p>
                )}
                {payment?.status === "verified" && (
                  <p className="text-sm text-green-700">
                    Code <span className="font-mono">{payment.mpesaCode}</span> verified — see you there! 🔥
                  </p>
                )}
              </>
            )}

            {reservation!.status === "waitlisted" && (
              <p className="text-sm text-zinc-600">
                You&apos;ll be moved to a confirmed spot automatically if a space opens up.
              </p>
            )}

            <CancelButton reservationId={reservation!.id} />
          </>
        )}
      </div>
    </section>
  );
}
