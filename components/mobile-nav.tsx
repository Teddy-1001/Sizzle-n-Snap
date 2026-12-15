"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/actions/auth";

type NavSession = { name: string; role: string } | null;

export default function MobileNav({ session }: { session: NavSession }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu after a navigation completes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const linkCls =
    "block rounded-xl px-4 py-3.5 text-lg font-medium hover:bg-orange-50";

  const menu = (
    <div className="fixed inset-0 z-50 flex flex-col bg-background md:hidden">
      <div className="flex h-14 items-center justify-between border-b border-orange-100 px-4">
        <span className="font-bold">
          Sizzle<span className="text-orange-600">-n-</span>Snap
        </span>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-orange-50"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <Link href="/events" className={linkCls}>
          Hangouts
        </Link>
        {session ? (
          <>
            <Link href="/events/new" className={linkCls}>
              + Host a hangout
            </Link>
            <Link href="/dashboard" className={linkCls}>
              Dashboard
            </Link>
            <Link href="/profile" className={linkCls}>
              Profile ({session.name.split(" ")[0]})
            </Link>
            {session.role === "admin" && (
              <Link href="/admin/payments" className={`${linkCls} text-orange-700`}>
                Admin
              </Link>
            )}
          </>
        ) : (
          <>
            <Link href="/login" className={linkCls}>
              Log in
            </Link>
            <Link
              href="/register"
              className="block rounded-xl bg-orange-600 px-4 py-3.5 text-lg font-semibold text-white"
            >
              Join now
            </Link>
          </>
        )}
      </nav>
      {session && (
        <div className="border-t border-orange-100 p-4">
          <form action={logout}>
            <button
              type="submit"
              className="w-full rounded-xl border border-zinc-200 px-4 py-3.5 text-left text-lg font-medium text-zinc-600 hover:bg-orange-50"
            >
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-orange-50"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        )}
      </button>

      {open && createPortal(menu, document.body)}
    </div>
  );
}
