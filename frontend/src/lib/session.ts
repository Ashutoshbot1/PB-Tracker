import "server-only";
import { cookies } from "next/headers";

/**
 * The browser only ever talks to this Next.js app. The API session token lives
 * in an HttpOnly cookie on this domain and is forwarded to the API by the server.
 */
export const SESSION_COOKIE = "pbt_session";

/** Matches the API's session TTL: 24 hours from sign-in, not extended by use. */
const SESSION_MAX_AGE = 24 * 60 * 60;

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value || undefined;
}

export async function setSessionToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionToken(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
