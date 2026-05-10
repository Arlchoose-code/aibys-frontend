import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ session_id: string; filepath: string[] }> }
) {
  const { session_id } = await params;

  // Get raw URL path to handle corrupted filenames properly
  const url = req.nextUrl.pathname;
  const prefix = `/api/workspace/${session_id}/files/`;
  const rawPath = url.slice(url.indexOf(prefix) + prefix.length);

  // Clean corrupted markdown link syntax: [hello.py](http://hello.py) -> hello.py
  const cleanPath = decodeURIComponent(rawPath)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]/g, "$1"); // also clean [hello.py] without url part

  return forwardRequest(`/api/workspace/${session_id}/files/${cleanPath}`, { method: "GET" });
}