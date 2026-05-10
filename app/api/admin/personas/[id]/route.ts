import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  return forwardRequest(`/admin/personas/${id}`, { method: "PUT", body: JSON.stringify(body) });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forwardRequest(`/admin/personas/${id}`, { method: "DELETE" });
}