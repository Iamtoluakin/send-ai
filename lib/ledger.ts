import { Prisma, LedgerEntryType, PaymentStatus, TransferStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

function assertPositiveCredits(amountCredits: number) {
  if (!Number.isSafeInteger(amountCredits) || amountCredits <= 0 || amountCredits > 2_147_483_647) {
    throw new Error("Credits must be a positive integer.");
  }
}

export async function createTransfer(input: {
  senderId: string;
  recipientEmail?: string;
  recipientUsername?: string;
  amountCredits: number;
  note?: string;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);
  const note = input.note?.trim() || null;

  return prisma.$transaction(async (tx) => {
    const recipient = input.recipientEmail
      ? await tx.user.findFirst({
          where: { email: { equals: input.recipientEmail.trim(), mode: "insensitive" } },
          select: { id: true },
        })
      : input.recipientUsername
        ? await tx.user.findUnique({
            where: { username: input.recipientUsername.replace(/^@/, "").trim().toLowerCase() },
            select: { id: true },
          })
        : null;

    if (!recipient) {
      throw new Error("No send -AI account was found for that recipient.");
    }

    if (recipient.id === input.senderId) {
      throw new Error("Cannot send credits to yourself.");
    }

    const existing = await tx.transfer.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { recipient: { select: { username: true, name: true, email: true } } },
    });

    if (existing) {
      if (
        existing.senderId !== input.senderId ||
        existing.recipientId !== recipient.id ||
        existing.amountCredits !== input.amountCredits ||
        (existing.note ?? null) !== note
      ) {
        throw new Error("This transfer retry does not match the original request.");
      }

      return existing;
    }

    const senderWallet = await tx.wallet.upsert({
      where: { userId: input.senderId },
      update: {},
      create: { userId: input.senderId },
    });
    const recipientWallet = await tx.wallet.upsert({
      where: { userId: recipient.id },
      update: {},
      create: { userId: recipient.id },
    });

    const transfer = await tx.transfer.create({
      data: {
        senderId: input.senderId,
        recipientId: recipient.id,
        amountCredits: input.amountCredits,
        note,
        status: TransferStatus.COMPLETED,
        idempotencyKey: input.idempotencyKey,
        completedAt: new Date(),
      },
      include: { recipient: { select: { username: true, name: true, email: true } } },
    });

    const debit = await tx.wallet.updateMany({
      where: { id: senderWallet.id, balanceCredits: { gte: input.amountCredits } },
      data: { balanceCredits: { decrement: input.amountCredits } },
    });

    if (debit.count !== 1) {
      throw new Error("Insufficient sAI credits.");
    }

    const debitedSender = await tx.wallet.findUniqueOrThrow({ where: { id: senderWallet.id } });

    const creditedRecipient = await tx.wallet.update({
      where: { id: recipientWallet.id },
      data: { balanceCredits: { increment: input.amountCredits } },
    });

    await tx.ledgerEntry.createMany({
      data: [
        {
          walletId: senderWallet.id,
          type: LedgerEntryType.TRANSFER_OUT,
          deltaCredits: -input.amountCredits,
          balanceAfter: debitedSender.balanceCredits,
          transferId: transfer.id,
          idempotencyKey: `${input.idempotencyKey}:debit`,
        },
        {
          walletId: recipientWallet.id,
          type: LedgerEntryType.TRANSFER_IN,
          deltaCredits: input.amountCredits,
          balanceAfter: creditedRecipient.balanceCredits,
          transferId: transfer.id,
          idempotencyKey: `${input.idempotencyKey}:credit`,
        },
      ],
    });

    return transfer;
  }, txOptions);
}

export async function creditVerifiedPurchase(input: {
  userId: string;
  provider: string;
  providerReference: string;
  currency: string;
  amountMinor: number;
  dollars: number;
  amountCredits: number;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.paymentIntent.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { ledgerEntry: true },
    });

    if (
      existing &&
      (existing.userId !== input.userId ||
        existing.provider !== input.provider ||
        existing.providerReference !== input.providerReference ||
        existing.currency !== input.currency ||
        existing.amountMinor !== input.amountMinor ||
        existing.dollars !== input.dollars ||
        existing.amountCredits !== input.amountCredits)
    ) {
      throw new Error("Payment confirmation does not match the original purchase.");
    }

    if (existing?.status === PaymentStatus.VERIFIED) {
      return existing;
    }

    const wallet = await tx.wallet.findUniqueOrThrow({
      where: { userId: input.userId },
    });

    const paymentIntent = await tx.paymentIntent.upsert({
      where: { idempotencyKey: input.idempotencyKey },
      update: {
        status: PaymentStatus.VERIFIED,
        verifiedAt: new Date(),
      },
      create: {
        userId: input.userId,
        provider: input.provider,
        providerReference: input.providerReference,
        currency: input.currency,
        amountMinor: input.amountMinor,
        dollars: input.dollars,
        amountCredits: input.amountCredits,
        status: PaymentStatus.VERIFIED,
        idempotencyKey: input.idempotencyKey,
        verifiedAt: new Date(),
      },
    });

    const creditedWallet = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balanceCredits: { increment: input.amountCredits } },
    });

    await tx.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        type: LedgerEntryType.PURCHASE,
        deltaCredits: input.amountCredits,
        balanceAfter: creditedWallet.balanceCredits,
        paymentIntentId: paymentIntent.id,
        idempotencyKey: `${input.idempotencyKey}:purchase-credit`,
      },
    });

    return paymentIntent;
  }, txOptions);
}

export async function recordPendingPurchase(input: {
  userId: string;
  provider: string;
  providerReference: string;
  currency: string;
  amountMinor: number;
  dollars: number;
  amountCredits: number;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);

  const existing = await prisma.paymentIntent.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });

  if (existing) {
    if (
      existing.userId !== input.userId ||
      existing.provider !== input.provider ||
      existing.providerReference !== input.providerReference ||
      existing.currency !== input.currency ||
      existing.amountMinor !== input.amountMinor ||
      existing.dollars !== input.dollars ||
      existing.amountCredits !== input.amountCredits
    ) {
      throw new Error("Purchase retry does not match the original payment.");
    }
    return existing;
  }

  return prisma.paymentIntent.create({
    data: {
      userId: input.userId,
      provider: input.provider,
      providerReference: input.providerReference,
      currency: input.currency,
      amountMinor: input.amountMinor,
      dollars: input.dollars,
      amountCredits: input.amountCredits,
      status: PaymentStatus.PENDING,
      idempotencyKey: input.idempotencyKey,
    },
  });
}

export async function markPendingPurchaseFailed(idempotencyKey: string) {
  return prisma.paymentIntent.updateMany({
    where: { idempotencyKey, status: PaymentStatus.PENDING },
    data: { status: PaymentStatus.FAILED },
  });
}

const txOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  maxWait: 5000,
  timeout: 10000,
};
