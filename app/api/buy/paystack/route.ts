import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { dollarsToCredits } from "@/lib/credits";
import { markPendingPurchaseFailed, recordPendingPurchase } from "@/lib/ledger";
import { getPaystackNgnAmountMinor, initializePaystackTransaction } from "@/lib/paystack";

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  const email = session?.user?.email;
  if (!userId || !email) return NextResponse.json({ error: "Sign in with an email address to continue." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { dollars?: number } | null;
  const dollars = Number(body?.dollars);
  if (!Number.isSafeInteger(dollars) || dollars < 1 || dollars > 5000) {
    return NextResponse.json({ error: "Choose a purchase amount between $1 and $5,000." }, { status: 400 });
  }

  let amountMinor: number;
  try {
    amountMinor = getPaystackNgnAmountMinor(dollars);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Paystack is not configured." }, { status: 503 });
  }

  const reference = `sendai-${randomUUID().replaceAll("-", "")}`;
  const idempotencyKey = `paystack:${reference}`;
  const amountCredits = dollarsToCredits(dollars);
  await recordPendingPurchase({
    userId,
    provider: "paystack",
    providerReference: reference,
    currency: "NGN",
    amountMinor,
    dollars,
    amountCredits,
    idempotencyKey,
  });

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/$/, "");
  try {
    const transaction = await initializePaystackTransaction({
      email,
      amount: amountMinor,
      reference,
      callbackUrl: `${appUrl}/api/buy/paystack/callback`,
    });
    return NextResponse.json({ url: transaction.authorization_url });
  } catch (error) {
    await markPendingPurchaseFailed(idempotencyKey);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not start Paystack checkout." }, { status: 502 });
  }
}
