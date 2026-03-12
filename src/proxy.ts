import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_TOKEN_KEY = "ems-token";
const PROTECTED_PREFIXES = ["/dashboard", "/students", "/attendance", "/fees", "/settings"];
const LOGIN_PATH = "/login";

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_TOKEN_KEY)?.value;

  if (isProtectedPath(pathname) && !token) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname === LOGIN_PATH || pathname === "/signup") && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/students",
    "/students/:path*",
    "/attendance",
    "/attendance/:path*",
    "/fees",
    "/fees/:path*",
    "/settings",
    "/settings/:path*",
    "/login",
    "/signup",
  ],
};
