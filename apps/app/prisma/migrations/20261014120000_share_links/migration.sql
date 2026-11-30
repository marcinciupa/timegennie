-- AlterTable
ALTER TABLE "Generation" ADD COLUMN     "shareBlockedAt" TIMESTAMP(3),
ADD COLUMN     "shareId" TEXT,
ADD COLUMN     "shareViews" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "sharedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ShareReport" (
    "id" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "email" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,
    "resolution" TEXT,

    CONSTRAINT "ShareReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShareReport_resolvedAt_createdAt_idx" ON "ShareReport"("resolvedAt", "createdAt");

-- CreateIndex
CREATE INDEX "ShareReport_generationId_idx" ON "ShareReport"("generationId");

-- CreateIndex
CREATE INDEX "ShareReport_ipHash_createdAt_idx" ON "ShareReport"("ipHash", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Generation_shareId_key" ON "Generation"("shareId");

-- AddForeignKey
ALTER TABLE "ShareReport" ADD CONSTRAINT "ShareReport_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "Generation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

