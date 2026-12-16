import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE = "dt_token";

/**
 * Optimistic route protection: signed-out visitors are redirected to /login
 * before any page renders. The Express API verifies the JWT on every request,
 * so a forged/expired cookie still gets a 401 and the client signs out.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(AUTH_COOKIE);
  const isLogin = pathname === "/login";
  // The landing page is public; it shows "Open dashboard" instead of "Sign in" when signed in.
  const isPublic = isLogin || pathname === "/";

  if (!hasSession && !isPublic) {
    const url = new URL("/login", request.url);
    if (pathname !== "/dashboard") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (hasSession && isLogin) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Everything except the API proxy, Next internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
