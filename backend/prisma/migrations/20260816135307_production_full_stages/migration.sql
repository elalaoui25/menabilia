-- AlterTable
ALTER TABLE "ProductionBatch" ADD COLUMN     "conditionnementEquipment" TEXT,
ADD COLUMN     "conditionnementNotes" TEXT,
ADD COLUMN     "controlDate" TIMESTAMP(3),
ADD COLUMN     "controlSampleSize" TEXT,
ADD COLUMN     "fillingFilledCount" INTEGER,
ADD COLUMN     "fillingFilledRemaining" INTEGER,
ADD COLUMN     "fillingLabeledCount" INTEGER,
ADD COLUMN     "fillingLabeledRemaining" INTEGER,
ADD COLUMN     "fncNumber" TEXT,
ADD COLUMN     "melangeEquipment" TEXT,
ADD COLUMN     "melangeNotes" TEXT,
ADD COLUMN     "peseeEquipment" TEXT;

-- CreateTable
CREATE TABLE "ProductionCheckItem" (
    "id" SERIAL NOT NULL,
    "productionBatchId" INTEGER NOT NULL,
    "stage" "ProductionStage" NOT NULL,
    "section" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "criterion" TEXT,
    "result" TEXT,
    "isConform" BOOLEAN,
    "recordedById" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductionCheckItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ProductionCheckItem" ADD CONSTRAINT "ProductionCheckItem_productionBatchId_fkey" FOREIGN KEY ("productionBatchId") REFERENCES "ProductionBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionCheckItem" ADD CONSTRAINT "ProductionCheckItem_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
