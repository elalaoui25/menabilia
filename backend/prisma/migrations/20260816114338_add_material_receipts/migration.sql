-- CreateEnum
CREATE TYPE "MaterialCategory" AS ENUM ('CHIMIQUE', 'EMBALLAGE', 'CONSOMMABLE');

-- CreateTable
CREATE TABLE "MaterialReceipt" (
    "id" SERIAL NOT NULL,
    "category" "MaterialCategory" NOT NULL,
    "productName" TEXT NOT NULL,
    "supplier" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "lotNumber" TEXT,
    "deliveryNote" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "isConform" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "receivedById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaterialReceipt_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MaterialReceipt" ADD CONSTRAINT "MaterialReceipt_receivedById_fkey" FOREIGN KEY ("receivedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
