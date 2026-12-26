ALTER TABLE "PaymentIntent" ALTER COLUMN "stripePaymentIntentId" DROP NOT NULL;
ALTER TABLE "PaymentIntent"
  ADD COLUMN "provider" TEXT NOT NULL DEFAULT 'stripe',
  ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD',
  ADD COLUMN "amountMinor" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "providerReference" TEXT;

UPDATE "PaymentIntent"
SET "amountMinor" = "dollars" * 100,
    "providerReference" = "stripePaymentIntentId";

ALTER TABLE "PaymentIntent" ALTER COLUMN "amountMinor" DROP DEFAULT;

CREATE UNIQUE INDEX "PaymentIntent_providerReference_key" ON "PaymentIntent"("providerReference");
