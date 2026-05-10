import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

const API_URL = process.env.API_URL!;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  // Forward query string (buat guest_session param)
  const search = req.nextUrl.search; // e.g. "?guest_session=xxx"

  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const backendRes = await fetch(`${API_URL}/api/files/${id}${search}`, {
    headers,
    cache: "no-store",
  });

  if (!backendRes.ok) {
    const data = await backendRes
      .json()
      .catch(() => ({ error: `Server error ${backendRes.status}` }));
    return NextResponse.json(data, { status: backendRes.status });
  }

  // Passthrough binary body dengan header penting
  const resHeaders = new Headers();
  const passHeaders = [
    "content-type",
    "content-length",
    "content-disposition",
    "cache-control",
  ];
  for (const h of passHeaders) {
    const v = backendRes.headers.get(h);
    if (v) resHeaders.set(h, v);
  }

  return new NextResponse(backendRes.body, {
    status: 200,
    headers: resHeaders,
  });
}