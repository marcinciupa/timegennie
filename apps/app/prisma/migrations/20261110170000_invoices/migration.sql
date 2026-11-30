-- Invoices, receipts and credit notes for credit purchases (#T1461). Only adds: older images start on this database unchanged.
ALTER TABLE "Purchase" ADD COLUMN "invoiceWanted" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Purchase" ADD COLUMN "invoiceId" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "invoiceNumber" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "chargeId" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "cardBrand" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "cardLast4" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "payMethod" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "businessName" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "taxId" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "taxIdType" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "taxExempt" TEXT;
ALTER TABLE "Purchase" ADD COLUMN "creditedCents" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Purchase" ADD COLUMN "docsCheckedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "Purchase_invoiceId_key" ON "Purchase"("invoiceId");

CREATE TABLE "PurchaseCreditNote" (
    "id" TEXT NOT NULL,
    "purchaseId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "taxCents" INTEGER NOT NULL DEFAULT 0,
    "refundId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PurchaseCreditNote_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PurchaseCreditNote_purchaseId_idx" ON "PurchaseCreditNote"("purchaseId");
ALTER TABLE "PurchaseCreditNote" ADD CONSTRAINT "PurchaseCreditNote_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "Purchase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
