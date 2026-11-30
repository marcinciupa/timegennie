-- CreateTable
CREATE TABLE "CastItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "generationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CastItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CastItem_generationId_key" ON "CastItem"("generationId");

-- CreateIndex
CREATE INDEX "CastItem_userId_kind_createdAt_idx" ON "CastItem"("userId", "kind", "createdAt");
