import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { payPaymentRequest, serializePaymentRequest } from "@/lib/payment-requests";

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { token } = await context.params;

  try {
    const paymentRequest = await payPaymentRequest({
      token,
      payerUserId: session.user.id,
      payerEmail: session.user.email,
    });

    return NextResponse.json({ request: serializePaymentRequest(paymentRequest) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment failed" },
      { status: 400 },
    );
  }
}
