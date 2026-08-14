-- Add recipient claim and provider-fulfillment states for sAI redemption requests.
ALTER TYPE "LedgerEntryType" ADD VALUE IF NOT EXISTS 'REDEMPTION_HOLD';
ALTER TYPE "LedgerEntryType" ADD VALUE IF NOT EXISTS 'REDEMPTION_FULFILLED';
ALTER TYPE "LedgerEntryType" ADD VALUE IF NOT EXISTS 'REDEMPTION_FAILED';

CREATE TYPE "RedemptionStatus" AS ENUM (
  'PENDING_CLAIM',
  'AUTHORIZED',
  'MANUAL_REVIEW',
  'FULFILLMENT_PENDING',
  'FULFILLED',
  'FAILED',
  'REFUNDED',
  'EXPIRED',
  'CANCELED'
);

CREATE TABLE "RedemptionRequest" (
  "id" TEXT NOT NULL,
  "senderId" TEXT NOT NULL,
  "recipientUserId" TEXT,
  "recipientEmail" TEXT NOT NULL,
  "providerKey" TEXT NOT NULL,
  "amountCredits" INTEGER NOT NULL,
  "estimatedProviderCredits" INTEGER NOT NULL,
  "note" TEXT,
  "status" "RedemptionStatus" NOT NULL DEFAULT 'PENDING_CLAIM',
  "providerFulfillmentMode" TEXT NOT NULL DEFAULT 'manual',
  "providerReference" TEXT,
  "operatorNotes" TEXT,
  "claimTokenHash" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "authorizationAcceptedAt" TIMESTAMP(3),
  "authorizationIpHash" TEXT,
  "authorizationUserAgent" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "claimedAt" TIMESTAMP(3),
  "fulfilledAt" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "RedemptionRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RedemptionRequest_claimTokenHash_key" ON "RedemptionRequest"("claimTokenHash");
CREATE UNIQUE INDEX "RedemptionRequest_idempotencyKey_key" ON "RedemptionRequest"("idempotencyKey");
CREATE INDEX "RedemptionRequest_recipientEmail_status_idx" ON "RedemptionRequest"("recipientEmail", "status");
CREATE INDEX "RedemptionRequest_senderId_createdAt_idx" ON "RedemptionRequest"("senderId", "createdAt");
CREATE INDEX "RedemptionRequest_providerKey_status_idx" ON "RedemptionRequest"("providerKey", "status");

ALTER TABLE "RedemptionRequest"
  ADD CONSTRAINT "RedemptionRequest_senderId_fkey"
  FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RedemptionRequest"
  ADD CONSTRAINT "RedemptionRequest_recipientUserId_fkey"
  FOREIGN KEY ("recipientUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "LedgerEntry" ADD COLUMN "redemptionRequestId" TEXT;
CREATE INDEX "LedgerEntry_redemptionRequestId_idx" ON "LedgerEntry"("redemptionRequestId");

ALTER TABLE "LedgerEntry"
  ADD CONSTRAINT "LedgerEntry_redemptionRequestId_fkey"
  FOREIGN KEY ("redemptionRequestId") REFERENCES "RedemptionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

