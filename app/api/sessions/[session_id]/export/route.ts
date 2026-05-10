import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ session_id: string }> }) {
  const { session_id } = await params;
  const format = req.nextUrl.searchParams.get("format") ?? "md";
  return forwardRequest(`/api/sessions/${session_id}/export?format=${format}`);
}