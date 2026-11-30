-- Emails sent per kind and day (#T1481): counts only, no addresses. Older images ignore the table.
CREATE TABLE "EmailStat" (
    "kind" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "sent" INTEGER NOT NULL DEFAULT 0,
    "failed" INTEGER NOT NULL DEFAULT 0,
    "lastSentAt" TIMESTAMP(3),
    "lastFailedAt" TIMESTAMP(3),

    CONSTRAINT "EmailStat_pkey" PRIMARY KEY ("kind","day")
);
