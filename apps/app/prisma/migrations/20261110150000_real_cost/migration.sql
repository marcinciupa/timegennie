-- What a job really cost at the platform (lib/realCost.ts): costUsd takes the billed amount once the platform reports it,
-- quotedUsd keeps the quote the price was made from. External models settle a while after the job, so costFinal says when it is for good.
-- Only adds columns with defaults: images from before it start with "No pending migrations" and ignore them.

-- AlterTable
ALTER TABLE "Generation" ADD COLUMN "quotedUsd" DOUBLE PRECISION;
ALTER TABLE "Generation" ADD COLUMN "costFinal" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Generation" ADD COLUMN "costAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Generation_costFinal_finishedAt_idx" ON "Generation"("costFinal", "finishedAt");
