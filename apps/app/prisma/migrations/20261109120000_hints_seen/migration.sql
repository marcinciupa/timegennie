-- Contextual onboarding: the tips an account has dismissed (ids from lib/hints.ts), shared by the web and mobile apps.
ALTER TABLE "User" ADD COLUMN "hintsSeen" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
