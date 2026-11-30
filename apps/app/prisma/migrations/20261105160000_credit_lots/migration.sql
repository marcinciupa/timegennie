-- Credit lots: every grant has its own expiry (Terms section 7).
ALTER TYPE "CreditReason" ADD VALUE 'EXPIRY';

CREATE TABLE "CreditLot" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "remaining" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "reminderSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreditLot_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CreditLotUse" (
    "id" TEXT NOT NULL,
    "lotId" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    CONSTRAINT "CreditLotUse_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CreditLot_userId_remaining_idx" ON "CreditLot"("userId", "remaining");
CREATE INDEX "CreditLot_expiresAt_remaining_idx" ON "CreditLot"("expiresAt", "remaining");
CREATE INDEX "CreditLotUse_generationId_idx" ON "CreditLotUse"("generationId");
ALTER TABLE "CreditLot" ADD CONSTRAINT "CreditLot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CreditLotUse" ADD CONSTRAINT "CreditLotUse_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "CreditLot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Balances from before lots: valid for 12 months from today.
INSERT INTO "CreditLot" ("id", "userId", "source", "amount", "remaining", "expiresAt")
SELECT 'legacy-' || "id", "id", 'ADMIN', "credits", "credits", CURRENT_TIMESTAMP + INTERVAL '12 months' FROM "User" WHERE "credits" > 0;
