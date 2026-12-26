import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { creditVerifiedPurchase, markPendingPurchaseFailed } from "@/lib/ledger";
import { verifyPaystackTransaction } from "@/lib/paystack";

function validSignature(payload: string, signature: string | null) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature || !/^[a-f\d]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret).update(payload).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  const payload = await request.text();
  if (!validSignature(payload, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid Paystack signature." }, { status: 401 });
  }

  const event = JSON.parse(payload) as { event?: string; data?: { reference?: string } };
  const reference = event.data?.reference;
  if (!reference || !["charge.success", "charge.failed"].includes(event.event ?? "")) {
    return NextResponse.json({ received: true });
  }

  const purchase = await prisma.paymentIntent.findFirst({ where: { provider: "paystack", providerReference: reference } });
  if (!purchase) return NextResponse.json({ received: true });

  try {
    const transaction = await verifyPaystackTransaction(reference);
    if (
      transaction.reference !== purchase.providerReference ||
      transaction.currency !== purchase.currency ||
      transaction.amount !== purchase.amountMinor
    ) return NextResponse.json({ error: "Paystack transaction does not match purchase." }, { status: 400 });

    if (transaction.status === "success") {
      await creditVerifiedPurchase({
        userId: purchase.userId,
        provider: purchase.provider,
        providerReference: purchase.providerReference,
        currency: purchase.currency,
        amountMinor: purchase.amountMinor,
        dollars: purchase.dollars,
        amountCredits: purchase.amountCredits,
        idempotencyKey: purchase.idempotencyKey,
      });
    } else if (["failed", "abandoned"].includes(transaction.status)) {
      await markPendingPurchaseFailed(purchase.idempotencyKey);
    }
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Could not verify Paystack transaction." }, { status: 502 });
  }
}
