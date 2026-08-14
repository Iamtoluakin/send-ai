import { NextResponse } from "next/server";
import { getPaymentRequestByToken } from "@/lib/payment-requests";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const paymentRequest = await getPaymentRequestByToken(token);

  if (!paymentRequest) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  return NextResponse.json({ request: paymentRequest });
}
