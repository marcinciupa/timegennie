-- TimeGennie's own posts on Explore (#T1553): a creation staff posted as TimeGennie, with a title of its own.
-- Only adds two columns; nothing that exists changes, and an image from before this starts on it.
ALTER TABLE "Generation" ADD COLUMN "official" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Generation" ADD COLUMN "publicTitle" TEXT;
