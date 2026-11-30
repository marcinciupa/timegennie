-- A second factor for the admin panel: a code from an authenticator app. Set up only by a command on the server.
CREATE TABLE "AdminTotp" (
    "email" TEXT NOT NULL,
    "secretEnc" TEXT NOT NULL,
    "lastStep" INTEGER NOT NULL DEFAULT 0,
    "failures" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminTotp_pkey" PRIMARY KEY ("email")
);
