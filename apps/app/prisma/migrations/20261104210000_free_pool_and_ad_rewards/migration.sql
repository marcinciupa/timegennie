-- One Stardust pocket: every generation pays first from the daily free pool (freeCredits), then from the balance (credits).
ALTER TYPE "CreditReason" ADD VALUE 'AD_REWARD';
ALTER TABLE "Generation" ADD COLUMN "freeCredits" INTEGER NOT NULL DEFAULT 0;
