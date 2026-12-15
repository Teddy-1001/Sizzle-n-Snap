import type { Metadata } from "next";
import PaymentsTable from "@/components/admin-payments";
import { getPendingPayments } from "@/lib/queries";

export const metadata: Metadata = { title: "Admin · Payments" };

export default async function AdminPaymentsPage() {
  const payments = await getPendingPayments();
  const pendingCount = payments.filter((p) => p.status === "submitted").length;

  return (
    <div>
      <h2 className="mb-1 font-semibold">Payment submissions</h2>
      <p className="mb-4 text-sm text-zinc-500">
        {pendingCount} awaiting verification · codes are unique per reservation.
      </p>
      {payments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-orange-200 p-12 text-center text-sm text-zinc-500">
          No payment submissions yet.
        </div>
      ) : (
        <PaymentsTable payments={payments} />
      )}
    </div>
  );
}
