import { forwardRequest } from "@/lib/server";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  return forwardRequest("/api/share", { method: "GET" });
}