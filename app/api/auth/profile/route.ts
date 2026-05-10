import { forwardRequest } from "@/lib/server";
import { NextRequest } from "next/server";

export async function PUT(req: NextRequest) {
  const body = await req.text();
  return forwardRequest("/api/auth/profile", { method: "PUT", body });
}