import { Prisma, LedgerEntryType, PaymentStatus, TransferStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

function assertPositiveCredits(amountCredits: number) {
  if (!Number.isInteger(amountCredits) || amountCredits <= 0) {
    throw new Error("Credits must be a positive integer.");
  }
}

export async function createTransfer(input: {
  senderId: string;
  recipientUsername: string;
  amountCredits: number;
  note?: string;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.transfer.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });

    if (existing) {
      return existing;
    }

    const recipient = await tx.user.findUniqueOrThrow({
      where: { username: input.recipientUsername },
      select: { id: true },
    });

    if (recipient.id === input.senderId) {
      throw new Error("Cannot send credits to yourself.");
    }

    const senderWallet = await tx.wallet.findUniqueOrThrow({
      where: { userId: input.senderId },
    });

    if (senderWallet.balanceCredits < input.amountCredits) {
      throw new Error("Insufficient AI credits.");
    }

    const recipientWallet = await tx.wallet.findUniqueOrThrow({
      where: { userId: recipient.id },
    });

    const transfer = await tx.transfer.create({
      data: {
        senderId: input.senderId,
        recipientId: recipient.id,
        amountCredits: input.amountCredits,
        note: input.note,
        status: TransferStatus.COMPLETED,
        idempotencyKey: input.idempotencyKey,
        completedAt: new Date(),
      },
    });

    const debitedSender = await tx.wallet.update({
      where: { id: senderWallet.id },
      data: { balanceCredits: { decrement: input.amountCredits } },
    });

    if (debitedSender.balanceCredits < 0) {
      throw new Error("Transfer would create a negative balance.");
    }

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
  aiProductId?: string;
  stripePaymentIntentId: string;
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
        aiProductId: input.aiProductId,
        stripePaymentIntentId: input.stripePaymentIntentId,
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

    if (input.aiProductId) {
      await tx.aiHolding.upsert({
        where: {
          walletId_aiProductId: {
            walletId: wallet.id,
            aiProductId: input.aiProductId,
          },
        },
        update: { balanceCredits: { increment: input.amountCredits } },
        create: {
          userId: input.userId,
          walletId: wallet.id,
          aiProductId: input.aiProductId,
          balanceCredits: input.amountCredits,
        },
      });
    }

    await tx.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        aiProductId: input.aiProductId,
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

const txOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  maxWait: 5000,
  timeout: 10000,
};
