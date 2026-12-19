import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE in src/lib/session.ts.
const SESSION_COOKIE = "pbt_session";

/**
 * Fast gate for signed-out visitors: no cookie means no session, so send them
 * to sign in before rendering. Pages still verify the session with the API.
 */
export function proxy(request: NextRequest) {
  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  // The marketing page is for visitors; signed-in users land on their home.
  if (request.nextUrl.pathname === "/") {
    return signedIn ? NextResponse.redirect(new URL("/home", request.url)) : NextResponse.next();
  }

  if (signedIn) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/", "/home", "/workouts", "/workouts/:path*", "/account", "/users/:path*"],
};
