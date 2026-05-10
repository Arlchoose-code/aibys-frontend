import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  // Forward raw body + original headers — JANGAN parse formData di sini
  // karena re-encode-nya bisa corrupt file (MIME type hilang, binary rusak, dll)
  const contentType = req.headers.get("content-type");
  if (!contentType || !contentType.startsWith("multipart/form-data")) {
    return NextResponse.json(
      { error: "Content-Type harus multipart/form-data" },
      { status: 400 }
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": contentType, // preserve boundary!
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  // req.body is ReadableStream — forward apa adanya
  const backendRes = await fetch(`${process.env.API_URL}/api/chat/upload`, {
    method: "POST",
    headers,
    body: req.body,
    // @ts-expect-error — duplex required untuk streaming body di Node fetch
    duplex: "half",
    cache: "no-store",
  });

  if (!backendRes.ok) {
    const data = await backendRes
      .json()
      .catch(() => ({ error: `Server error ${backendRes.status}` }));
    return NextResponse.json(data, { status: backendRes.status });
  }

  const resHeaders = new Headers();
  resHeaders.set("Content-Type", "text/event-stream");
  resHeaders.set("Cache-Control", "no-cache");
  resHeaders.set("Connection", "keep-alive");
  const sessionId = backendRes.headers.get("X-Session-ID");
  if (sessionId) resHeaders.set("X-Session-ID", sessionId);

  return new NextResponse(backendRes.body, {
    status: 200,
    headers: resHeaders,
  });
}