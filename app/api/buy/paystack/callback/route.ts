import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { creditVerifiedPurchase, markPendingPurchaseFailed } from "@/lib/ledger";
import { verifyPaystackTransaction } from "@/lib/paystack";

function returnHome(request: Request, purchase: "confirmed" | "failed" | "processing") {
  const url = new URL("/", request.url);
  url.searchParams.set("purchase", purchase);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference")?.trim();
  if (!reference) return returnHome(request, "failed");

  const purchase = await prisma.paymentIntent.findFirst({ where: { provider: "paystack", providerReference: reference } });
  if (!purchase) return returnHome(request, "failed");

  try {
    const transaction = await verifyPaystackTransaction(reference);
    if (
      transaction.reference !== purchase.providerReference ||
      transaction.currency !== purchase.currency ||
      transaction.amount !== purchase.amountMinor
    ) return returnHome(request, "failed");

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
      return returnHome(request, "confirmed");
    }
    if (["failed", "abandoned"].includes(transaction.status)) {
      await markPendingPurchaseFailed(purchase.idempotencyKey);
      return returnHome(request, "failed");
    }
    return returnHome(request, "processing");
  } catch {
    return returnHome(request, "processing");
  }
}
