-- Profile (#T1482): a nickname shown with what a person shares, and their picture choice.
ALTER TABLE "User" ADD COLUMN "nickname" TEXT;
ALTER TABLE "User" ADD COLUMN "useGooglePicture" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN "showOnShares" BOOLEAN NOT NULL DEFAULT true;
