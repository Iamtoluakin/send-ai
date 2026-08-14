import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { dollarsToCredits } from "@/lib/credits";
import { getStripe } from "@/lib/stripe";

const allowedDollarAmounts = new Set([5, 10, 25, 50, 100]);

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { dollars?: number } | null;
  const dollars = Number(body?.dollars);

  if (!Number.isInteger(dollars) || dollars <= 0 || (!allowedDollarAmounts.has(dollars) && dollars < 1)) {
    return NextResponse.json({ error: "Invalid purchase amount" }, { status: 400 });
  }

  const amountCredits = dollarsToCredits(dollars);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const stripe = getStripe();

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    client_reference_id: session.user.id,
    success_url: `${appUrl}/?purchase=success`,
    cancel_url: `${appUrl}/?purchase=cancelled`,
    metadata: {
      userId: session.user.id,
      dollars: String(dollars),
      amountCredits: String(amountCredits),
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: dollars * 100,
          product_data: {
            name: `${amountCredits.toLocaleString("en-US")} send -ai credits`,
            description: "Universal AI credits for your send -ai wallet",
          },
        },
      },
    ],
  });

  return NextResponse.json({ url: checkoutSession.url });
}
