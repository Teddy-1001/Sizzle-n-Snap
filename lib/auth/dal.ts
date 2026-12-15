import "server-only";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import User, { type UserDoc } from "@/lib/models/User";
import { getSession, type SessionPayload } from "@/lib/auth/session";

export type SafeUser = Pick<
  UserDoc,
  "name" | "username" | "email" | "bio" | "avatarUrl" | "role"
> & { id: string };

function toSafeUser(doc: UserDoc): SafeUser {
  return {
    id: doc._id.toString(),
    name: doc.name,
    username: doc.username,
    email: doc.email,
    bio: doc.bio,
    avatarUrl: doc.avatarUrl,
    role: doc.role,
  };
}

/**
 * Fresh user record for the current session, cached per request.
 * Returns null when signed out or the user no longer exists.
 */
export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  const doc = await User.findById(session.sub).lean();
  return doc ? toSafeUser(doc as unknown as UserDoc) : null;
});

/** Require a signed-in member; redirects to /login otherwise. */
export async function requireUser(nextPath?: string): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}

/**
 * Require an administrator. Renders 404 for non-admins so the admin
 * surface is not revealed; real enforcement also lives in every admin action.
 */
export async function requireAdmin(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") notFound();
  return user;
}

/** Session claims only (no DB hit). Use getCurrentUser when you need fresh data. */
export async function getSessionClaims(): Promise<SessionPayload | null> {
  return getSession();
}
