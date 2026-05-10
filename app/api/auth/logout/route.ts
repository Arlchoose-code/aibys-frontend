import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/server";

export async function POST() {
  const res = NextResponse.json({ success: true }, { status: 200 });
  return clearAuthCookies(res);
}