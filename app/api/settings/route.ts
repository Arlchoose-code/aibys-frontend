import { forwardRequest } from "@/lib/server";

export async function GET() {
  return forwardRequest("/api/settings/public");
}