import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sendPaymentRequestEmail } from "@/lib/claim-mail";
import { CREDIT_SYMBOL } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { buildRequestUrl, createPaymentRequest } from "@/lib/payment-requests";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    payerEmail?: string;
    amountCredits?: number;
    note?: string;
    idempotencyKey?: string;
  } | null;

  if (!body?.payerEmail || !body.amountCredits || !body.idempotencyKey) {
    return NextResponse.json({ error: "Missing request fields" }, { status: 400 });
  }

  const payerEmail = body.payerEmail.trim().toLowerCase();
  const payer = await prisma.user.findUnique({
    where: { email: payerEmail },
    select: { id: true },
  });

  if (!payer) {
    return NextResponse.json({ error: "Verify a send -AI user before creating a request." }, { status: 400 });
  }

  if (payer.id === session.user.id) {
    return NextResponse.json({ error: "Choose another payer before creating a request." }, { status: 400 });
  }

  try {
    const { paymentRequest, requestToken } = await createPaymentRequest({
      requesterId: session.user.id,
      payerEmail,
      amountCredits: body.amountCredits,
      note: body.note,
      idempotencyKey: body.idempotencyKey,
    });

    const requestUrl = requestToken ? buildRequestUrl(requestToken) : null;
    const mail = requestUrl
      ? await sendPaymentRequestEmail({
          to: paymentRequest.payerEmail,
          requestUrl,
          amountCredits: paymentRequest.amountCredits,
          requesterName: session.user.name ?? session.user.email ?? "A send -AI user",
          note: paymentRequest.note,
        })
      : { sent: false };

    return NextResponse.json({
      request: {
        id: paymentRequest.id,
        payerEmail: paymentRequest.payerEmail,
        amountCredits: paymentRequest.amountCredits,
        status: paymentRequest.status,
        expiresAt: paymentRequest.expiresAt,
      },
      requestUrl,
      emailSent: mail.sent,
      currency: CREDIT_SYMBOL,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Request creation failed" },
      { status: 400 },
    );
  }
}
