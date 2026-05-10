import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies, clearAuthCookies } from "@/lib/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!refreshToken) {
    const res = NextResponse.json(
      { success: false, error: "Refresh token tidak ada" },
      { status: 401 }
    );
    return clearAuthCookies(res);
  }

  const backendRes = await fetch(`${process.env.API_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    const res = NextResponse.json(data, { status: backendRes.status });
    return clearAuthCookies(res);
  }

  const { token, refresh_token } = data.data;
  const res = NextResponse.json(data, { status: 200 });
  return setAuthCookies(res, token, refresh_token);
}