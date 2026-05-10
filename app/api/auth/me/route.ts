import { NextResponse } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET() {
  return forwardRequest("/api/auth/me");
}