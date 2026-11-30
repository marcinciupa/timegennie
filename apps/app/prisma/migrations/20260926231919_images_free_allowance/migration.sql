-- AlterTable
ALTER TABLE "Generation" ADD COLUMN     "free" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sourceId" TEXT,
ALTER COLUMN "frames" SET DEFAULT 0,
ALTER COLUMN "fps" SET DEFAULT 0;

-- CreateIndex
CREATE INDEX "Generation_userId_kind_free_createdAt_idx" ON "Generation"("userId", "kind", "free", "createdAt");
