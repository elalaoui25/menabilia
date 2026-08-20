-- CreateTable
CREATE TABLE "PFStockEntry" (
    "id" SERIAL NOT NULL,
    "productionBatchId" INTEGER NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "enteredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enteredById" INTEGER NOT NULL,

    CONSTRAINT "PFStockEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PFStockWithdrawal" (
    "id" SERIAL NOT NULL,
    "pfStockEntryId" INTEGER NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "reason" TEXT,
    "withdrawnAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnById" INTEGER NOT NULL,

    CONSTRAINT "PFStockWithdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PFStockEntry_productionBatchId_key" ON "PFStockEntry"("productionBatchId");

-- AddForeignKey
ALTER TABLE "PFStockEntry" ADD CONSTRAINT "PFStockEntry_productionBatchId_fkey" FOREIGN KEY ("productionBatchId") REFERENCES "ProductionBatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PFStockEntry" ADD CONSTRAINT "PFStockEntry_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PFStockWithdrawal" ADD CONSTRAINT "PFStockWithdrawal_pfStockEntryId_fkey" FOREIGN KEY ("pfStockEntryId") REFERENCES "PFStockEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PFStockWithdrawal" ADD CONSTRAINT "PFStockWithdrawal_withdrawnById_fkey" FOREIGN KEY ("withdrawnById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
