-- CreateEnum
CREATE TYPE "SampleConformity" AS ENUM ('CONFORME', 'NON_CONFORME');

-- CreateTable
CREATE TABLE "MaterialSample" (
    "id" SERIAL NOT NULL,
    "materialReceiptId" INTEGER NOT NULL,
    "analyzedAt" TIMESTAMP(3) NOT NULL,
    "analyzedByName" TEXT NOT NULL,
    "conformity" "SampleConformity" NOT NULL DEFAULT 'CONFORME',
    "observations" TEXT,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaterialSample_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SampleCharacteristic" (
    "id" SERIAL NOT NULL,
    "sampleId" INTEGER NOT NULL,
    "parameter" TEXT NOT NULL,
    "specification" TEXT,
    "result" TEXT NOT NULL,
    "isConform" BOOLEAN,

    CONSTRAINT "SampleCharacteristic_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MaterialSample" ADD CONSTRAINT "MaterialSample_materialReceiptId_fkey" FOREIGN KEY ("materialReceiptId") REFERENCES "MaterialReceipt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaterialSample" ADD CONSTRAINT "MaterialSample_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SampleCharacteristic" ADD CONSTRAINT "SampleCharacteristic_sampleId_fkey" FOREIGN KEY ("sampleId") REFERENCES "MaterialSample"("id") ON DELETE CASCADE ON UPDATE CASCADE;
