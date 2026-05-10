import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forwardRequest(`/admin/apikeys/${id}`, { method: "DELETE" });
}