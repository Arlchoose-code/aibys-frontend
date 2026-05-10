import { NextRequest } from "next/server";
import { forwardRequest } from "@/lib/server";

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ branchId: string }> }
) {
  const { branchId } = await params;
  return forwardRequest(`/api/branches/${branchId}`);
}