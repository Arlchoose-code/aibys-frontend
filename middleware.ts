import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // skip static files and api routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/auth")
  ) {
    return NextResponse.next();
  }

  try {
    const API_URL = process.env.API_URL!;
    const res = await fetch(`${API_URL}/api/settings/public`, {
      cache: "no-store",
    });
    const data = await res.json();
    const maintenance = data.data?.maintenance_mode === "true";

    if (maintenance) {
      const token = req.cookies.get("token")?.value;
      if (!token) {
        // not logged in → show maintenance page (or redirect)
        return new NextResponse("Service under maintenance. Please try again later.", {
          status: 503,
          headers: { "Content-Type": "text/plain" },
        });
      }

      // check if admin
      const meRes = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const meData = await meRes.json();
      const role = meData.data?.role;

      if (role !== "admin") {
        return new NextResponse("Service under maintenance. Please try again later.", {
          status: 503,
          headers: { "Content-Type": "text/plain" },
        });
      }
      // admin → allowed through
    }
  } catch {
    // if settings unreachable, allow through
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};