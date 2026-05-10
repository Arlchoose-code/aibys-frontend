import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string }> }
) {
  const { session_id } = await params;
  const body = await req.text();
  return forwardRequest(`/api/sessions/${session_id}/title`, {
    method: "PUT",
    body,
  });
}