import { forwardRequest } from "@/lib/server";
import { NextRequest } from "next/server";

export async function DELETE(req: NextRequest) {
  return forwardRequest("/api/sessions/all", { method: "DELETE" });
}