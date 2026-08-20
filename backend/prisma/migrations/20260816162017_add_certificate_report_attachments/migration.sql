-- AlterTable
ALTER TABLE "CalibrationRecord" ADD COLUMN     "reportFile" TEXT,
ADD COLUMN     "reportOriginalName" TEXT;

-- AlterTable
ALTER TABLE "MaterialReceipt" ADD COLUMN     "certificateFile" TEXT,
ADD COLUMN     "certificateOriginalName" TEXT;
