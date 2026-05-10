import { forwardRequest } from "@/lib/server";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  return forwardRequest("/api/auth/logout-all", { method: "POST" });
}