import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_URL = process.env.API_URL!;

export async function forwardRequest(
  path: string,
  options: RequestInit = {}
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });

    const contentType = res.headers.get("content-type") ?? "";

    // Kalau response bukan JSON (file download, HTML, text, binary, dll)
    // pass-through raw — preserve semua header termasuk Content-Disposition
    if (!contentType.includes("application/json")) {
      const body = await res.arrayBuffer();
      const passthroughHeaders = new Headers();

      // Forward header-header yang penting buat download / inline render
      const forwardableHeaders = [
        "content-type",
        "content-disposition",
        "content-length",
        "cache-control",
      ];
      for (const h of forwardableHeaders) {
        const v = res.headers.get(h);
        if (v) passthroughHeaders.set(h, v);
      }

      return new NextResponse(body, {
        status: res.status,
        headers: passthroughHeaders,
      });
    }

    // Default: JSON response → parse + re-wrap
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to reach server" },
      { status: 503 }
    );
  }
}

export function setAuthCookies(res: NextResponse, token: string, refreshToken: string) {
  res.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
  res.cookies.set("refresh_token", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return res;
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete("token");
  res.cookies.delete("refresh_token");
  return res;
}

export async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("token")?.value ?? null;
}