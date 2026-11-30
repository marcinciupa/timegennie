-- DSA art. 16(2): optional reporter name and good-faith statement.
ALTER TABLE "ShareReport" ADD COLUMN "name" TEXT;
ALTER TABLE "ShareReport" ADD COLUMN "goodFaith" BOOLEAN NOT NULL DEFAULT false;
