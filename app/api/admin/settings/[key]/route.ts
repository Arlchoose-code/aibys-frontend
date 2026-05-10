import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const body = await req.json();
  return forwardRequest(`/admin/settings/${key}`, { method: "PUT", body: JSON.stringify(body) });
}