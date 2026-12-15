import "server-only";
import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifyToken,
  type SessionPayload,
} from "@/lib/auth/token";

export type { SessionPayload } from "@/lib/auth/token";

export async function createSessionCookie(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
}

export async function destroySessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** Read + verify the session cookie. Returns null when signed out. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}
