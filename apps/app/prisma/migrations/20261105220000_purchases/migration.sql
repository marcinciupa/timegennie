-- Stripe top-ups. A purchase outlives its account (accounting), so the user link goes null instead of cascading.
ALTER TYPE "CreditReason" ADD VALUE 'PAYMENT_REVERSAL';

CREATE TABLE "Purchase" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "pick" TEXT NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "paidCredits" INTEGER NOT NULL,
    "bonusCredits" INTEGER NOT NULL,
    "stripeSessionId" TEXT,
    "paymentIntentId" TEXT,
    "taxCents" INTEGER,
    "country" TEXT,
    "withdrawalAckAt" TIMESTAMP(3) NOT NULL,
    "withdrawalText" TEXT NOT NULL,
    "termsVersion" TEXT NOT NULL,
    "termsConsentAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "creditsExpireAt" TIMESTAMP(3),
    "receiptSentAt" TIMESTAMP(3),
    "refundedCents" INTEGER NOT NULL DEFAULT 0,
    "removedCredits" INTEGER NOT NULL DEFAULT 0,
    "disputedAt" TIMESTAMP(3),
    "disputeClearedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Purchase_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Purchase_stripeSessionId_key" ON "Purchase"("stripeSessionId");
CREATE UNIQUE INDEX "Purchase_paymentIntentId_key" ON "Purchase"("paymentIntentId");
CREATE INDEX "Purchase_userId_createdAt_idx" ON "Purchase"("userId", "createdAt");
CREATE INDEX "Purchase_status_paidAt_idx" ON "Purchase"("status", "paidAt");

ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "CreditLot" ADD COLUMN "purchaseId" TEXT;
CREATE INDEX "CreditLot_purchaseId_idx" ON "CreditLot"("purchaseId");
