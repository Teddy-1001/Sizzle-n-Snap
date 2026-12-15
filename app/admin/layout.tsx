import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Admin</h1>
        <nav className="flex gap-2 text-sm font-medium">
          <Link href="/admin/payments" className="rounded-full border border-orange-200 px-4 py-1.5 hover:bg-orange-50">
            Payments
          </Link>
          <Link href="/admin/events" className="rounded-full border border-orange-200 px-4 py-1.5 hover:bg-orange-50">
            Events
          </Link>
          <Link href="/admin/events/new" className="rounded-full bg-orange-600 px-4 py-1.5 text-white hover:bg-orange-700">
            + New event
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
