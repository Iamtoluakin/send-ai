import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createTransfer } from "@/lib/ledger";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    recipientUsername?: string;
    amountCredits?: number;
    note?: string;
    idempotencyKey?: string;
  } | null;

  if (!body?.recipientUsername || !body.amountCredits || !body.idempotencyKey) {
    return NextResponse.json({ error: "Missing transfer fields" }, { status: 400 });
  }

  try {
    const transfer = await createTransfer({
      senderId: session.user.id,
      recipientUsername: body.recipientUsername.replace(/^@/, ""),
      amountCredits: body.amountCredits,
      note: body.note,
      idempotencyKey: body.idempotencyKey,
    });

    return NextResponse.json({ transfer });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Transfer failed" },
      { status: 400 },
    );
  }
}
