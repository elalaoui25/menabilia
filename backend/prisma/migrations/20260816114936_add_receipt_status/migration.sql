-- CreateEnum
CREATE TYPE "ReceiptStatus" AS ENUM ('EN_ATTENTE', 'VALIDE', 'QUARANTAINE', 'REFUSE');

-- AlterTable
ALTER TABLE "MaterialReceipt" ADD COLUMN     "status" "ReceiptStatus" NOT NULL DEFAULT 'EN_ATTENTE',
ADD COLUMN     "statusUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "statusUpdatedById" INTEGER;

-- AddForeignKey
ALTER TABLE "MaterialReceipt" ADD CONSTRAINT "MaterialReceipt_statusUpdatedById_fkey" FOREIGN KEY ("statusUpdatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
