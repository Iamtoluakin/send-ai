import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { estimateUsd } from "@/lib/credits";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const wallet = await prisma.wallet.upsert({
    where: { userId: session.user.id },
    update: {},
    create: { userId: session.user.id },
  });

  return NextResponse.json({
    balanceCredits: wallet.balanceCredits,
    estimatedUsd: estimateUsd(wallet.balanceCredits),
  });
}
