-- The IP addresses an account was used from, for staff (lib/userIp.ts, Privacy Policy sections 2, 3 and 10).
-- Only adds a table: images from before it start with "No pending migrations" and ignore it.

-- CreateTable
CREATE TABLE "UserIp" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserIp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserIp_ip_idx" ON "UserIp"("ip");

-- CreateIndex
CREATE INDEX "UserIp_lastSeenAt_idx" ON "UserIp"("lastSeenAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserIp_userId_ip_key" ON "UserIp"("userId", "ip");

-- AddForeignKey
ALTER TABLE "UserIp" ADD CONSTRAINT "UserIp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
