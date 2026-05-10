import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function POST(_: NextRequest, { params }: { params: Promise<{ session_id: string }> }) {
  const { session_id } = await params;
  return forwardRequest(`/api/sessions/${session_id}/pin`, { method: "POST" });
}