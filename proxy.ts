import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, expectedSessionValue } from "@/lib/auth";

// Gate every /admin page and /api/admin endpoint behind the admin session
// cookie, except the login page and login endpoint themselves.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isLoginPath =
    pathname === "/admin/login" || pathname === "/api/admin/login";
  if (isLoginPath) return NextResponse.next();

  const expected = await expectedSessionValue();
  const session = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!expected || !session || session !== expected) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
