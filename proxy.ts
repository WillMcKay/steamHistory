import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PROFILE_PATH = /^\/(\d{17})$/;
const VIEWED_LIMIT = 10;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/settings")) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) {
      const url = new URL("/login", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const match = pathname.match(PROFILE_PATH);
  if (match) {
    const steamId = match[1];
    const viewed =
      request.cookies.get("viewed")?.value?.split(",").filter(Boolean) ?? [];

    if (!viewed.includes(steamId)) {
      const headers = new Headers(request.headers);
      headers.set("x-fresh-view", steamId);
      const response = NextResponse.next({ request: { headers } });
      response.cookies.set(
        "viewed",
        [...viewed, steamId].slice(-VIEWED_LIMIT).join(","),
        {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 365 * 2, // 2 years
        }
      );
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/settings/:path*", "/:steamId(\\d{17})"],
};
