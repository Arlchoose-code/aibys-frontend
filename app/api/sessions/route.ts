import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get("search") ?? "";
  const page = req.nextUrl.searchParams.get("page") ?? "1";
  return forwardRequest(`/api/sessions?page=${page}&search=${encodeURIComponent(search)}`);
}