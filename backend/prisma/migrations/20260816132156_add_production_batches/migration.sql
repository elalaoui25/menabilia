-- CreateEnum
CREATE TYPE "ProductionStatus" AS ENUM ('EN_COURS', 'TERMINE', 'LIBERE', 'REFUSE');

-- CreateTable
CREATE TABLE "ProductionBatch" (
    "id" SERIAL NOT NULL,
    "lotNumber" TEXT NOT NULL,
    "sheetNumber" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "productName" TEXT NOT NULL,
    "capacity" TEXT,
    "expiryDate" TIMESTAMP(3),
    "line" TEXT,
    "plannedQuantity" DOUBLE PRECISION,
    "client" TEXT,
    "unitsCount" INTEGER,
    "status" "ProductionStatus" NOT NULL DEFAULT 'EN_COURS',
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductionBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductionMaterialUsage" (
    "id" SERIAL NOT NULL,
    "productionBatchId" INTEGER NOT NULL,
    "stockWithdrawalId" INTEGER NOT NULL,

    CONSTRAINT "ProductionMaterialUsage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductionMaterialUsage_stockWithdrawalId_key" ON "ProductionMaterialUsage"("stockWithdrawalId");

-- AddForeignKey
ALTER TABLE "ProductionBatch" ADD CONSTRAINT "ProductionBatch_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionMaterialUsage" ADD CONSTRAINT "ProductionMaterialUsage_productionBatchId_fkey" FOREIGN KEY ("productionBatchId") REFERENCES "ProductionBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionMaterialUsage" ADD CONSTRAINT "ProductionMaterialUsage_stockWithdrawalId_fkey" FOREIGN KEY ("stockWithdrawalId") REFERENCES "StockWithdrawal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
