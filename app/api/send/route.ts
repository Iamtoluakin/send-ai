import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createTransfer } from "@/lib/ledger";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    recipientEmail?: string;
    recipientUsername?: string;
    amountCredits?: number;
    note?: string;
    idempotencyKey?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Missing transfer fields" }, { status: 400 });
  }

  const recipientEmail = typeof body.recipientEmail === "string" ? body.recipientEmail.trim() : "";
  const recipientUsername = typeof body.recipientUsername === "string" ? body.recipientUsername.replace(/^@/, "").trim() : "";
  const amountCredits = body.amountCredits;
  const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim() : "";
  const note = body.note;

  if ((!recipientEmail && !recipientUsername) || (recipientEmail && recipientUsername)) {
    return NextResponse.json({ error: "Provide either a recipient email or username." }, { status: 400 });
  }

  if (
    typeof amountCredits !== "number" ||
    !Number.isSafeInteger(amountCredits) ||
    amountCredits <= 0 ||
    amountCredits > 2_147_483_647
  ) {
    return NextResponse.json({ error: "Enter a valid positive sAI amount." }, { status: 400 });
  }

  if (!idempotencyKey || idempotencyKey.length > 200) {
    return NextResponse.json({ error: "A valid transfer request key is required." }, { status: 400 });
  }

  if (note !== undefined && typeof note !== "string") {
    return NextResponse.json({ error: "Transfer note must be text." }, { status: 400 });
  }

  if (typeof note === "string" && note.length > 140) {
    return NextResponse.json({ error: "Transfer notes must be 140 characters or fewer." }, { status: 400 });
  }

  try {
    const transfer = await createTransfer({
      senderId: session.user.id,
      recipientEmail: recipientEmail ? recipientEmail.toLowerCase() : undefined,
      recipientUsername: recipientUsername ? recipientUsername.toLowerCase() : undefined,
      amountCredits,
      note: typeof note === "string" ? note : undefined,
      idempotencyKey,
    });

    return NextResponse.json({
      transfer: {
        id: transfer.id,
        amountCredits: transfer.amountCredits,
        status: transfer.status,
        recipient: transfer.recipient,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Transfer failed" },
      { status: 400 },
    );
  }
}
