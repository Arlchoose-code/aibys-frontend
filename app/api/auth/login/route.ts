import { NextRequest, NextResponse } from "next/server";
import { forwardRequest, setAuthCookies } from "@/lib/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const backendRes = await fetch(`${process.env.API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    return NextResponse.json(data, { status: backendRes.status });
  }

  const { token, refresh_token } = data.data;
  const res = NextResponse.json(data, { status: 200 });
  return setAuthCookies(res, token, refresh_token);
}