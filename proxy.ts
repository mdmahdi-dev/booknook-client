import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = [
  "/add-book",
  "/my-books",
  "/my-borrows",
  "/profile",
];

/**
 * Optimistic redirect only. Protected pages and server operations validate the
 * real session with `requireSession()` / `auth.api.getSession()`. Book detail
 * pages require auth too, but `/books` itself is public.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected =
    PROTECTED_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    ) || pathname.startsWith("/books/");

  if (!isProtected) {
    return NextResponse.next();
  }

  if (!getSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/add-book/:path*",
    "/my-books/:path*",
    "/my-borrows/:path*",
    "/profile/:path*",
    "/books/:path+",
  ],
};
