import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const body = await req.json();

  const backendRes = await fetch(`${process.env.API_URL}/api/chat/regenerate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const headers = new Headers();
  headers.set("Content-Type", "text/event-stream");
  headers.set("Cache-Control", "no-cache");
  headers.set("Connection", "keep-alive");
  const sessionId = backendRes.headers.get("X-Session-ID");
  if (sessionId) headers.set("X-Session-ID", sessionId);

  return new NextResponse(backendRes.body, {
    status: backendRes.status,
    headers,
  });
}