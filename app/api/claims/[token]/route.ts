import { NextResponse } from "next/server";
import { getClaimByToken } from "@/lib/redemptions";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const claim = await getClaimByToken(token);

  if (!claim) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  return NextResponse.json({ claim });
}
