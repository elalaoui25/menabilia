-- CreateTable
CREATE TABLE "ReceiptStatusHistory" (
    "id" SERIAL NOT NULL,
    "receiptId" INTEGER NOT NULL,
    "fromStatus" "ReceiptStatus",
    "toStatus" "ReceiptStatus" NOT NULL,
    "observation" TEXT,
    "changedById" INTEGER NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReceiptStatusHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ReceiptStatusHistory" ADD CONSTRAINT "ReceiptStatusHistory_receiptId_fkey" FOREIGN KEY ("receiptId") REFERENCES "MaterialReceipt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReceiptStatusHistory" ADD CONSTRAINT "ReceiptStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
