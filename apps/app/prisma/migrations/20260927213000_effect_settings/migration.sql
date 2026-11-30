-- CreateTable
CREATE TABLE "EffectSetting" (
    "id" TEXT NOT NULL,
    "pausedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pausedBy" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "EffectSetting_pkey" PRIMARY KEY ("id")
);

