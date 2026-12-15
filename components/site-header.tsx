import Link from "next/link";
import { getSessionClaims } from "@/lib/auth/dal";
import { logout } from "@/lib/actions/auth";
import MobileNav from "@/components/mobile-nav";

export default async function SiteHeader() {
  const session = await getSessionClaims();

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="text-lg">Sizzle<span className="text-orange-600">-n-</span>Snap</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium md:flex">
          <Link href="/events" className="rounded-lg px-3 py-2 hover:bg-orange-50">
            Hangouts
          </Link>
          {session ? (
            <>
              <Link href="/events/new" className="rounded-lg px-3 py-2 text-orange-700 hover:bg-orange-50">
                + Host
              </Link>
              <Link href="/dashboard" className="rounded-lg px-3 py-2 hover:bg-orange-50">
                Dashboard
              </Link>
              <Link href="/profile" className="rounded-lg px-3 py-2 hover:bg-orange-50">
                {session.name.split(" ")[0]}
              </Link>
              {session.role === "admin" && (
                <Link href="/admin/payments" className="rounded-lg px-3 py-2 text-orange-700 hover:bg-orange-50">
                  Admin
                </Link>
              )}
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-lg px-3 py-2 text-zinc-500 hover:bg-orange-50 hover:text-foreground"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-orange-50">
                Log in
              </Link>
              <Link
                href="/register"
                className="ml-1 rounded-full bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
              >
                Join now
              </Link>
            </>
          )}
        </nav>
        <MobileNav session={session ? { name: session.name, role: session.role } : null} />
      </div>
    </header>
  );
}
