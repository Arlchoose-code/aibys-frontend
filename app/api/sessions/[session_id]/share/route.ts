import { forwardRequest } from "@/lib/server";
import { NextRequest } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  return forwardRequest(`/api/sessions/${session_id}/share`, { method: "POST" });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  return forwardRequest(`/api/sessions/${session_id}/share`, { method: "GET" });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  return forwardRequest(`/api/sessions/${session_id}/share`, { method: "DELETE" });
}