import { NextResponse } from "next/server";
import { creditVerifiedPurchase, markPendingPurchaseFailed, recordPendingPurchase } from "@/lib/ledger";
import { getStripe } from "@/lib/stripe";

function checkoutPurchase(checkoutSession: import("stripe").Stripe.Checkout.Session) {
  const userId = checkoutSession.metadata?.userId;
  const amountCredits = Number(checkoutSession.metadata?.amountCredits);
  const dollars = Number(checkoutSession.metadata?.dollars);
  const amountMinor = checkoutSession.amount_total;
  const currency = checkoutSession.currency?.toUpperCase() ?? "USD";
  const paymentIntent = checkoutSession.payment_intent;
  const providerReference =
    typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id ?? checkoutSession.id;

  if (
    !userId ||
    !Number.isInteger(amountCredits) ||
    amountCredits <= 0 ||
    !Number.isInteger(dollars) ||
    dollars <= 0 ||
    typeof amountMinor !== "number" ||
    !Number.isInteger(amountMinor) ||
    amountMinor <= 0 ||
    currency !== "USD" ||
    amountMinor !== dollars * 100
  ) {
    return null;
  }

  return {
    userId,
    provider: "stripe",
    providerReference,
    currency,
    amountMinor,
    dollars,
    amountCredits,
    idempotencyKey: `stripe:checkout:${checkoutSession.id}`,
  };
}

async function creditStripePurchase(checkoutSession: import("stripe").Stripe.Checkout.Session) {
  const purchase = checkoutPurchase(checkoutSession);
  if (!purchase) return;

  await creditVerifiedPurchase(purchase);
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Missing Stripe webhook signature or secret" }, { status: 400 });
  }

  const payload = await request.text();
  const stripe = getStripe();
  let event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe webhook signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const checkoutSession = event.data.object;
    const purchase = checkoutPurchase(checkoutSession);

    if (purchase) {
      if (checkoutSession.payment_status === "paid") {
        await creditVerifiedPurchase(purchase);
      } else {
        await recordPendingPurchase(purchase);
      }
    }
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    await creditStripePurchase(event.data.object);
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const purchase = checkoutPurchase(event.data.object);
    if (purchase) {
      await recordPendingPurchase(purchase);
      await markPendingPurchaseFailed(purchase.idempotencyKey);
    }
  }

  return NextResponse.json({ received: true });
}
