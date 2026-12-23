"use server";

import { redirect } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api";
import { safeNextPath } from "@/lib/data";
import { clearSessionToken, getSessionToken, setSessionToken } from "@/lib/session";

function readSessionToken(headers: Headers): string | null {
  for (const cookie of headers.getSetCookie()) {
    const match = /^sessionToken=([^;]+)/.exec(cookie);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

/** Exchanges a Google ID token for an API session and stores it on this domain. */
export async function signInWithGoogle(credential: string, next: string): Promise<{ error: string }> {
  if (typeof credential !== "string" || credential.length < 20 || credential.length > 4096) {
    return { error: "Google didn't return a valid sign-in. Please try again." };
  }

  try {
    const { headers } = await apiRequest<{ success: boolean }>("/auth/google", {
      method: "POST",
      body: { idToken: credential },
      token: null,
    });
    const token = readSessionToken(headers);
    if (!token) return { error: "Sign-in worked but no session was created. Please try again." };
    await setSessionToken(token);
  } catch (error) {
    if (error instanceof ApiError && [502, 503, 504].includes(error.status)) {
      return { error: "Sign-in is temporarily unavailable. Please try again." };
    }
    return { error: "We couldn't verify your Google account. Please try again." };
  }

  redirect(safeNextPath(next));
}

export async function signOut(): Promise<void> {
  const token = await getSessionToken();
  if (token) {
    // Revoke the server session too; the cookie is cleared either way.
    await apiRequest("/auth/logout", { method: "POST", token }).catch(() => undefined);
  }
  await clearSessionToken();
  redirect("/");
}
