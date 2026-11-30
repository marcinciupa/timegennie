-- The admin panel: API keys, a fuller action log, notes, the model catalog, published models and prices.
ALTER TABLE "User" ADD COLUMN "freeImagesPerDay" INTEGER;
ALTER TABLE "User" ADD COLUMN "sessionsValidFrom" TIMESTAMP(3);

ALTER TABLE "Generation" ADD COLUMN "provider" TEXT NOT NULL DEFAULT 'deapi';
ALTER TABLE "Generation" ADD COLUMN "removedAt" TIMESTAMP(3);
ALTER TABLE "Generation" ADD COLUMN "removedBy" TEXT;
ALTER TABLE "Generation" ADD COLUMN "retryOf" TEXT;

ALTER TABLE "AdminLog" ADD COLUMN "actor" TEXT NOT NULL DEFAULT 'panel';
ALTER TABLE "AdminLog" ADD COLUMN "keyId" TEXT;
ALTER TABLE "AdminLog" ADD COLUMN "ip" TEXT;
ALTER TABLE "AdminLog" ADD COLUMN "reason" TEXT;
ALTER TABLE "AdminLog" ADD COLUMN "before" JSONB;
ALTER TABLE "AdminLog" ADD COLUMN "after" JSONB;
CREATE INDEX "AdminLog_action_createdAt_idx" ON "AdminLog"("action", "createdAt");
CREATE INDEX "AdminLog_target_createdAt_idx" ON "AdminLog"("target", "createdAt");

CREATE TABLE "AdminNote" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminNote_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AdminNote_userId_createdAt_idx" ON "AdminNote"("userId", "createdAt");
ALTER TABLE "AdminNote" ADD CONSTRAINT "AdminNote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "AdminApiKey" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "scopes" TEXT[],
    "ipAllow" TEXT[],
    "ownerEmail" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "revokedBy" TEXT,
    "lastUsedAt" TIMESTAMP(3),
    "lastUsedIp" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminApiKey_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminApiKey_keyHash_key" ON "AdminApiKey"("keyHash");
CREATE INDEX "AdminApiKey_createdAt_idx" ON "AdminApiKey"("createdAt");

CREATE TABLE "AdminIdempotency" (
    "keyId" TEXT NOT NULL,
    "idemKey" TEXT NOT NULL,
    "bodyHash" TEXT NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 0,
    "response" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminIdempotency_pkey" PRIMARY KEY ("keyId", "idemKey")
);
CREATE INDEX "AdminIdempotency_createdAt_idx" ON "AdminIdempotency"("createdAt");

CREATE TABLE "ProviderModel" (
    "provider" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "types" TEXT[],
    "status" TEXT,
    "limits" JSONB,
    "defaults" JSONB,
    "features" JSONB,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "goneAt" TIMESTAMP(3),

    CONSTRAINT "ProviderModel_pkey" PRIMARY KEY ("provider", "slug")
);

CREATE TABLE "ConfigRevision" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "note" TEXT,
    "basedOn" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedBy" TEXT,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "ConfigRevision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ConfigRevision_kind_status_createdAt_idx" ON "ConfigRevision"("kind", "status", "createdAt");
