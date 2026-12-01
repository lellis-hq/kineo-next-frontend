import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { signinPath } from "@/lib/signin-return";

// /goodbye's headers live in next.config.ts `headers()`: the proxy can't
// override Cache-Control for static pages.

export function proxy(request: NextRequest) {
  const here = `${request.nextUrl.pathname}${request.nextUrl.search}`;

  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL(signinPath(here), request.url));
  }

  // A cookie says nothing about validity: when it has expired, `requireMember`
  // reads this to send the re-authentication back to the same view.
  const headers = new Headers(request.headers);
  headers.set("x-kineo-path", here);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    "/",
    "/profile",
    "/profile/:path*",
    "/applications",
    "/applications/:path*",
    // Covers the browse feed, `/listings/mine` and their detail pages.
    "/listings",
    "/listings/:path*",
  ],
};
