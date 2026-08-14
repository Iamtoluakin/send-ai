import { NextResponse } from "next/server";
import { creditVerifiedPurchase } from "@/lib/ledger";
import { getStripe } from "@/lib/stripe";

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

    if (checkoutSession.payment_status === "paid") {
      const userId = checkoutSession.metadata?.userId;
      const amountCredits = Number(checkoutSession.metadata?.amountCredits);
      const dollars = Number(checkoutSession.metadata?.dollars);
      const stripePaymentIntentId =
        typeof checkoutSession.payment_intent === "string"
          ? checkoutSession.payment_intent
          : checkoutSession.id;

      if (userId && Number.isInteger(amountCredits) && amountCredits > 0 && Number.isInteger(dollars)) {
        await creditVerifiedPurchase({
          userId,
          stripePaymentIntentId,
          dollars,
          amountCredits,
          idempotencyKey: `stripe:checkout:${checkoutSession.id}`,
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
