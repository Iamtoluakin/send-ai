import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { CREDIT_SYMBOL } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { sendClaimEmail } from "@/lib/claim-mail";
import { aiProviders, formatProviderEquivalent } from "@/lib/providers";
import { buildClaimUrl, createRedemptionClaim } from "@/lib/redemptions";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    recipientEmail?: string;
    providerKey?: string;
    amountCredits?: number;
    note?: string;
    idempotencyKey?: string;
  } | null;

  if (!body?.recipientEmail || !body.providerKey || !body.amountCredits || !body.idempotencyKey) {
    return NextResponse.json({ error: "Missing claim fields" }, { status: 400 });
  }

  const recipientEmail = body.recipientEmail.trim().toLowerCase();
  const recipient = await prisma.user.findUnique({
    where: { email: recipientEmail },
    select: { id: true },
  });

  if (!recipient) {
    return NextResponse.json({ error: "Verify a send -AI user before creating a claim." }, { status: 400 });
  }

  if (recipient.id === session.user.id) {
    return NextResponse.json({ error: "Choose another recipient before creating a claim." }, { status: 400 });
  }

  try {
    const { claimToken, redemptionRequest } = await createRedemptionClaim({
      senderId: session.user.id,
      recipientEmail,
      providerKey: body.providerKey,
      amountCredits: body.amountCredits,
      note: body.note,
      idempotencyKey: body.idempotencyKey,
    });

    const provider = aiProviders.find((item) => item.key === redemptionRequest.providerKey);
    const claimUrl = buildClaimUrl(claimToken);
    const mail = await sendClaimEmail({
      to: redemptionRequest.recipientEmail,
      claimUrl,
      amountCredits: redemptionRequest.amountCredits,
      providerName: provider?.name ?? redemptionRequest.providerKey,
      senderName: session.user.name ?? session.user.email ?? "A send -AI user",
    });

    return NextResponse.json({
      claim: {
        id: redemptionRequest.id,
        recipientEmail: redemptionRequest.recipientEmail,
        providerKey: redemptionRequest.providerKey,
        providerName: provider?.name ?? redemptionRequest.providerKey,
        amountCredits: redemptionRequest.amountCredits,
        estimatedProviderCredits: redemptionRequest.estimatedProviderCredits,
        providerEquivalentLabel: provider
          ? formatProviderEquivalent(redemptionRequest.amountCredits, provider)
          : `${redemptionRequest.amountCredits} ${redemptionRequest.providerKey}`,
        status: redemptionRequest.status,
        expiresAt: redemptionRequest.expiresAt,
      },
      claimUrl,
      emailSent: mail.sent,
      message: mail.sent
        ? `Claim email sent.`
        : `Claim created. Share the claim link while SMTP is not configured.`,
      currency: CREDIT_SYMBOL,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Claim creation failed" },
      { status: 400 },
    );
  }
}
