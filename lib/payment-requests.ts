import { createHash, randomBytes } from "crypto";
import { LedgerEntryType, PaymentRequestStatus, Prisma, TransferStatus } from "@prisma/client";
import { CREDIT_SYMBOL } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/redemptions";

const REQUEST_EXPIRY_DAYS = 14;

function createRequestToken() {
  return randomBytes(32).toString("base64url");
}

function hashRequestToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function expiresAt() {
  const date = new Date();
  date.setDate(date.getDate() + REQUEST_EXPIRY_DAYS);
  return date;
}

function assertPositiveCredits(amountCredits: number) {
  if (!Number.isInteger(amountCredits) || amountCredits <= 0) {
    throw new Error(`${CREDIT_SYMBOL} amount must be a positive integer.`);
  }
}

export function buildRequestUrl(token: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${appUrl}/request/${token}`;
}

export async function createPaymentRequest(input: {
  requesterId: string;
  payerEmail: string;
  amountCredits: number;
  note?: string;
  idempotencyKey: string;
}) {
  assertPositiveCredits(input.amountCredits);

  const payerEmail = normalizeEmail(input.payerEmail);

  if (!payerEmail.includes("@")) {
    throw new Error("Payer email is required.");
  }

  const existing = await prisma.paymentRequest.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });

  if (existing) {
    return { paymentRequest: existing, requestToken: null };
  }

  const requestToken = createRequestToken();
  const paymentRequest = await prisma.paymentRequest.create({
    data: {
      requesterId: input.requesterId,
      payerEmail,
      amountCredits: input.amountCredits,
      note: input.note,
      status: PaymentRequestStatus.PENDING,
      requestTokenHash: hashRequestToken(requestToken),
      idempotencyKey: input.idempotencyKey,
      expiresAt: expiresAt(),
    },
  });

  return { paymentRequest, requestToken };
}

export async function getPaymentRequestByToken(token: string) {
  const request = await prisma.paymentRequest.findUnique({
    where: { requestTokenHash: hashRequestToken(token) },
    include: {
      requester: {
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

  return {
    id: request.id,
    payerEmail: request.payerEmail,
    amountCredits: request.amountCredits,
    status: request.status,
    note: request.note,
    requesterName: request.requester.name ?? request.requester.username ?? request.requester.email ?? "A send -AI user",
    expiresAt: request.expiresAt,
    paidAt: request.paidAt,
  };
}

export async function payPaymentRequest(input: {
  token: string;
  payerUserId: string;
  payerEmail: string;
}) {
  const payerEmail = normalizeEmail(input.payerEmail);

  return prisma.$transaction(async (tx) => {
    const request = await tx.paymentRequest.findUnique({
      where: { requestTokenHash: hashRequestToken(input.token) },
      include: {
        requester: {
          select: {
            username: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!request) {
      throw new Error("Request not found.");
    }

    if (request.status === PaymentRequestStatus.PAID) {
      return request;
    }

    if (request.status !== PaymentRequestStatus.PENDING) {
      throw new Error("This request is no longer payable.");
    }

    if (request.expiresAt < new Date()) {
      await tx.paymentRequest.update({
        where: { id: request.id },
        data: { status: PaymentRequestStatus.EXPIRED },
      });
      throw new Error("This request has expired.");
    }

    if (normalizeEmail(request.payerEmail) !== payerEmail) {
      throw new Error(`This request must be paid by ${request.payerEmail}.`);
    }

    if (request.requesterId === input.payerUserId) {
      throw new Error("Cannot pay a request from yourself.");
    }

    const payerWallet = await tx.wallet.upsert({
      where: { userId: input.payerUserId },
      update: {},
      create: { userId: input.payerUserId },
    });

    if (payerWallet.balanceCredits < request.amountCredits) {
      throw new Error(`Insufficient ${CREDIT_SYMBOL} credits.`);
    }

    const requesterWallet = await tx.wallet.upsert({
      where: { userId: request.requesterId },
      update: {},
      create: { userId: request.requesterId },
    });

    const idempotencyKey = `payment-request:${request.id}:pay`;
    const existingTransfer = await tx.transfer.findUnique({
      where: { idempotencyKey },
    });

    const transfer = existingTransfer ?? (await tx.transfer.create({
      data: {
        senderId: input.payerUserId,
        recipientId: request.requesterId,
        amountCredits: request.amountCredits,
        note: request.note ? `Request payment: ${request.note}` : "Request payment",
        status: TransferStatus.COMPLETED,
        idempotencyKey,
        completedAt: new Date(),
      },
    }));

    const debitedPayer = await tx.wallet.update({
      where: { id: payerWallet.id },
      data: { balanceCredits: { decrement: request.amountCredits } },
    });

    if (debitedPayer.balanceCredits < 0) {
      throw new Error("Payment would create a negative balance.");
    }

    const creditedRequester = await tx.wallet.update({
      where: { id: requesterWallet.id },
      data: { balanceCredits: { increment: request.amountCredits } },
    });

    await tx.ledgerEntry.createMany({
      data: [
        {
          walletId: payerWallet.id,
          type: LedgerEntryType.TRANSFER_OUT,
          deltaCredits: -request.amountCredits,
          balanceAfter: debitedPayer.balanceCredits,
          transferId: transfer.id,
          idempotencyKey: `${idempotencyKey}:debit`,
        },
        {
          walletId: requesterWallet.id,
          type: LedgerEntryType.REQUEST_PAYMENT,
          deltaCredits: request.amountCredits,
          balanceAfter: creditedRequester.balanceCredits,
          transferId: transfer.id,
          idempotencyKey: `${idempotencyKey}:credit`,
        },
      ],
      skipDuplicates: true,
    });

    return tx.paymentRequest.update({
      where: { id: request.id },
      data: {
        payerUserId: input.payerUserId,
        status: PaymentRequestStatus.PAID,
        paidAt: new Date(),
      },
      include: {
        requester: {
          select: {
            username: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }, txOptions);
}

export function serializePaymentRequest(
  request: Awaited<ReturnType<typeof payPaymentRequest>>,
) {
  return {
    id: request.id,
    payerEmail: request.payerEmail,
    amountCredits: request.amountCredits,
    status: request.status,
    note: request.note,
    requesterName: request.requester.name ?? request.requester.username ?? request.requester.email ?? "A send -AI user",
    expiresAt: request.expiresAt,
    paidAt: request.paidAt,
  };
}

const txOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  maxWait: 5000,
  timeout: 10000,
};
