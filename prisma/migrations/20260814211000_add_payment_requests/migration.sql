CREATE TYPE "PaymentRequestStatus" AS ENUM (
  'PENDING',
  'PAID',
  'DECLINED',
  'CANCELED',
  'EXPIRED'
);

CREATE TABLE "PaymentRequest" (
  "id" TEXT NOT NULL,
  "requesterId" TEXT NOT NULL,
  "payerUserId" TEXT,
  "payerEmail" TEXT NOT NULL,
  "amountCredits" INTEGER NOT NULL,
  "note" TEXT,
  "status" "PaymentRequestStatus" NOT NULL DEFAULT 'PENDING',
  "requestTokenHash" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "paidAt" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PaymentRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentRequest_requestTokenHash_key" ON "PaymentRequest"("requestTokenHash");
CREATE UNIQUE INDEX "PaymentRequest_idempotencyKey_key" ON "PaymentRequest"("idempotencyKey");
CREATE INDEX "PaymentRequest_payerEmail_status_idx" ON "PaymentRequest"("payerEmail", "status");
CREATE INDEX "PaymentRequest_requesterId_createdAt_idx" ON "PaymentRequest"("requesterId", "createdAt");

ALTER TABLE "PaymentRequest"
  ADD CONSTRAINT "PaymentRequest_requesterId_fkey"
  FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PaymentRequest"
  ADD CONSTRAINT "PaymentRequest_payerUserId_fkey"
  FOREIGN KEY ("payerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

