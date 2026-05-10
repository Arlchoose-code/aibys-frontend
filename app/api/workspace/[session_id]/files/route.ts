import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET(_: NextRequest, { params }: { params: Promise<{ session_id: string }> }) {
  const { session_id } = await params;
  return forwardRequest(`/api/workspace/${session_id}/files`, { method: "GET" });
}