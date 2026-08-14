import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { acceptClaim } from "@/lib/redemptions";
import { aiProviders, formatProviderEquivalent } from "@/lib/providers";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { acceptedTerms?: boolean } | null;

  if (!body?.acceptedTerms) {
    return NextResponse.json({ error: "Recipient authorization is required" }, { status: 400 });
  }

  const { token } = await context.params;

  try {
    const claim = await acceptClaim({
      token,
      recipientUserId: session.user.id,
      recipientEmail: session.user.email,
      authorizationIp: request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? undefined,
      authorizationUserAgent: request.headers.get("user-agent") ?? undefined,
    });
    const provider = aiProviders.find((item) => item.key === claim.providerKey);

    return NextResponse.json({
      claim: {
        id: claim.id,
        status: claim.status,
        providerKey: claim.providerKey,
        amountCredits: claim.amountCredits,
        estimatedProviderCredits: claim.estimatedProviderCredits,
        providerEquivalentLabel: provider
          ? formatProviderEquivalent(claim.amountCredits, provider)
          : `${claim.amountCredits} ${claim.providerKey}`,
        claimedAt: claim.claimedAt,
        authorizationAcceptedAt: claim.authorizationAcceptedAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Claim failed" },
      { status: 400 },
    );
  }
}
