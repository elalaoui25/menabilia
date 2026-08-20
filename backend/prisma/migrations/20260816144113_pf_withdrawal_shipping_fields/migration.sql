-- AlterTable
ALTER TABLE "PFStockWithdrawal" ADD COLUMN     "destination" TEXT,
ADD COLUMN     "labelingConform" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "packagingConform" BOOLEAN NOT NULL DEFAULT true;
