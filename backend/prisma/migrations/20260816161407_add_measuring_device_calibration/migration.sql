-- CreateEnum
CREATE TYPE "DeviceStatus" AS ENUM ('ACTIF', 'HORS_SERVICE');

-- CreateTable
CREATE TABLE "MeasuringDevice" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "reference" TEXT,
    "serialNumber" TEXT,
    "location" TEXT,
    "calibrationFrequencyMonths" INTEGER NOT NULL,
    "lastCalibrationDate" TIMESTAMP(3),
    "nextCalibrationDate" TIMESTAMP(3),
    "status" "DeviceStatus" NOT NULL DEFAULT 'ACTIF',
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MeasuringDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CalibrationRecord" (
    "id" SERIAL NOT NULL,
    "deviceId" INTEGER NOT NULL,
    "calibrationDate" TIMESTAMP(3) NOT NULL,
    "nextDueDate" TIMESTAMP(3) NOT NULL,
    "provider" TEXT,
    "certificateNumber" TEXT,
    "isConform" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "recordedById" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CalibrationRecord_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MeasuringDevice" ADD CONSTRAINT "MeasuringDevice_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CalibrationRecord" ADD CONSTRAINT "CalibrationRecord_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "MeasuringDevice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CalibrationRecord" ADD CONSTRAINT "CalibrationRecord_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
