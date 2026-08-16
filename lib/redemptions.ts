import { createHash, randomBytes } from "crypto";
import { LedgerEntryType, Prisma, RedemptionStatus } from "@prisma/client";
import { CREDIT_SYMBOL, formatCredits } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import {
  aiProviders,
  estimateProviderCredits,
  formatProviderEquivalent,
  isProviderSupported,
  type ProviderKey,
} from "@/lib/providers";

const CLAIM_EXPIRY_DAYS = 14;

const txOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  maxWait: 5000,
  timeout: 10000,
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hashClaimToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function hashMetadata(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function createClaimToken() {
  return randomBytes(32).toString("base64url");
}

function expiresAt() {
  const date = new Date();
  date.setDate(date.getDate() + CLAIM_EXPIRY_DAYS);
  return date;
}

function assertPositiveCredits(amountCredits: number) {
  if (!Number.isInteger(amountCredits) || amountCredits <= 0) {
    throw new Error(`${CREDIT_SYMBOL} amount must be a positive integer.`);
  }
}

function assertProvider(providerKey: string) {
  const provider = aiProviders.find((item) => item.key === providerKey);

  if (!provider) {
    throw new Error("Unsupported provider.");
  }

  if (!isProviderSupported(providerKey)) {
    throw new Error(`${provider.name} is not available yet.`);
  }

  return provider;
}

export async function createRedemptionClaim(input: {
  senderId: string;
  recipientEmail: string;
  providerKey: string;
  amountCredits: number;
  note?: string;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);
  const provider = assertProvider(input.providerKey);
  const recipientEmail = normalizeEmail(input.recipientEmail);

  if (!recipientEmail.includes("@")) {
    throw new Error("Recipient email is required.");
  }

  const claimToken = createClaimToken();
  const claimTokenHash = hashClaimToken(claimToken);
  const estimatedProviderCredits = estimateProviderCredits(input.amountCredits, provider);

  const redemptionRequest = await prisma.$transaction(async (tx) => {
    const existing = await tx.redemptionRequest.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });

    if (existing) {
      return existing;
    }

    const senderWallet = await tx.wallet.findUniqueOrThrow({
      where: { userId: input.senderId },
    });

    if (senderWallet.balanceCredits < input.amountCredits) {
      throw new Error(`Insufficient ${CREDIT_SYMBOL} credits.`);
    }

    const request = await tx.redemptionRequest.create({
      data: {
        senderId: input.senderId,
        recipientEmail,
        providerKey: provider.key,
        amountCredits: input.amountCredits,
        estimatedProviderCredits,
        note: input.note,
        status: RedemptionStatus.PENDING_CLAIM,
        providerFulfillmentMode: "manual",
        claimTokenHash,
        idempotencyKey: input.idempotencyKey,
        expiresAt: expiresAt(),
      },
    });

    const debitedWallet = await tx.wallet.update({
      where: { id: senderWallet.id },
      data: { balanceCredits: { decrement: input.amountCredits } },
    });

    if (debitedWallet.balanceCredits < 0) {
      throw new Error("Claim would create a negative sender balance.");
    }

    await tx.ledgerEntry.create({
      data: {
        walletId: senderWallet.id,
        type: LedgerEntryType.REDEMPTION_HOLD,
        deltaCredits: -input.amountCredits,
        balanceAfter: debitedWallet.balanceCredits,
        redemptionRequestId: request.id,
        idempotencyKey: `${input.idempotencyKey}:hold`,
      },
    });

    return request;
  }, txOptions);

  return {
    claimToken,
    redemptionRequest,
  };
}

export async function getClaimByToken(token: string) {
  const request = await prisma.redemptionRequest.findUnique({
    where: { claimTokenHash: hashClaimToken(token) },
    include: {
      sender: {
        select: {
          username: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!request) {
    return null;
  }

  const provider = aiProviders.find((item) => item.key === request.providerKey);

  return {
    id: request.id,
    recipientEmail: request.recipientEmail,
    providerKey: request.providerKey,
    providerName: provider?.name ?? request.providerKey,
    amountCredits: request.amountCredits,
    estimatedProviderCredits: request.estimatedProviderCredits,
    providerEquivalentLabel: provider
      ? formatProviderEquivalent(request.amountCredits, provider)
      : `${formatCredits(request.amountCredits)} ${request.providerKey}`,
    status: request.status,
    note: request.note,
    senderName: request.sender.name ?? request.sender.username ?? request.sender.email ?? "A send -AI user",
    expiresAt: request.expiresAt,
    claimedAt: request.claimedAt,
    authorizationAcceptedAt: request.authorizationAcceptedAt,
  };
}

export async function acceptClaim(input: {
  token: string;
  recipientUserId: string;
  recipientEmail: string;
  authorizationIp?: string;
  authorizationUserAgent?: string;
}) {
  const recipientEmail = normalizeEmail(input.recipientEmail);

  return prisma.$transaction(async (tx) => {
    const request = await tx.redemptionRequest.findUnique({
      where: { claimTokenHash: hashClaimToken(input.token) },
    });

    if (!request) {
      throw new Error("Claim not found.");
    }

    if (request.recipientEmail !== recipientEmail) {
      throw new Error("This claim must be accepted from the recipient email address.");
    }

    if (request.status === RedemptionStatus.AUTHORIZED || request.status === RedemptionStatus.MANUAL_REVIEW) {
      return request;
    }

    if (request.status !== RedemptionStatus.PENDING_CLAIM) {
      throw new Error("This claim is no longer available.");
    }

    if (request.expiresAt < new Date()) {
      await tx.redemptionRequest.update({
        where: { id: request.id },
        data: { status: RedemptionStatus.EXPIRED },
      });
      throw new Error("This claim has expired.");
    }

    return tx.redemptionRequest.update({
      where: { id: request.id },
      data: {
        recipientUserId: input.recipientUserId,
        status: RedemptionStatus.AUTHORIZED,
        authorizationAcceptedAt: new Date(),
        authorizationIpHash: input.authorizationIp ? hashMetadata(input.authorizationIp) : null,
        authorizationUserAgent: input.authorizationUserAgent,
        claimedAt: new Date(),
        operatorNotes: `Recipient authorized send -AI to attempt provider fulfillment for ${formatCredits(
          request.amountCredits,
        )} ${CREDIT_SYMBOL}.`,
      },
    });
  }, txOptions);
}

export function buildClaimUrl(token: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${appUrl}/claim/${token}`;
}
