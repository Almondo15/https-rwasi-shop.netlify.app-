import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "rwasi_session";

/**
 * First gate for the admin area: redirects to /login when no session
 * cookie is present. Real session validation happens server-side in the
 * admin layout and in every /api/admin route (this file runs on the edge
 * and cannot touch the database).
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (hasSession) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
