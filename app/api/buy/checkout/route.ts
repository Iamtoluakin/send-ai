import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { dollarsToCredits } from "@/lib/credits";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { dollars?: number } | null;
  const dollars = Number(body?.dollars);

  if (!Number.isSafeInteger(dollars) || dollars < 1 || dollars > 5000) {
    return NextResponse.json({ error: "Choose a purchase amount between $1 and $5,000." }, { status: 400 });
  }

  const amountCredits = dollarsToCredits(dollars);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const stripe = getStripe();

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: session.user.id,
    payment_method_types: ["card", "us_bank_account"],
    payment_method_options: {
      us_bank_account: {
        financial_connections: {
          permissions: ["payment_method"],
        },
      },
    },
    success_url: `${appUrl}/?purchase=processing`,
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
            name: `${amountCredits.toLocaleString("en-US")} sAI credits`,
            description: "Universal sAI credits for your send -AI wallet",
          },
        },
      },
    ],
  });

  return NextResponse.json({ url: checkoutSession.url });
}
