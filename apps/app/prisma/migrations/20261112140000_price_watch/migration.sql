-- The daily price watch (#T1458): one row a day with the platform's models and prices and what they make in credits.
-- Only adds a table; older images ignore it.
CREATE TABLE "PriceWatch" (
    "day" DATE NOT NULL,
    "takenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trigger" TEXT NOT NULL DEFAULT 'daily',
    "data" JSONB NOT NULL,
    "flags" JSONB NOT NULL,
    "alarms" INTEGER NOT NULL DEFAULT 0,
    "warnings" INTEGER NOT NULL DEFAULT 0,
    "changes" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PriceWatch_pkey" PRIMARY KEY ("day")
);
