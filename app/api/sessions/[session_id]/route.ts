import { NextRequest, NextResponse } from "next/server";
import { forwardRequest } from "@/lib/server";
import { cookies } from "next/headers";

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;

  // Try authenticated endpoint first
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (token) {
    return forwardRequest(`/api/sessions/${session_id}`);
  }

  // No token — use guest endpoint (no auth required)
  return forwardRequest(`/api/sessions/${session_id}/guest`);
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  return forwardRequest(`/api/sessions/${session_id}`, { method: "DELETE" });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  const body = await req.json();
  return forwardRequest(`/api/sessions/${session_id}/title`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}