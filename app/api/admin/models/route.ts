import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET() {
  return forwardRequest("/admin/models");
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return forwardRequest("/admin/models", { method: "POST", body: JSON.stringify(body) });
}