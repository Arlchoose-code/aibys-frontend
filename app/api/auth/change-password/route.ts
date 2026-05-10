import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  return forwardRequest("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(body),
  });
}