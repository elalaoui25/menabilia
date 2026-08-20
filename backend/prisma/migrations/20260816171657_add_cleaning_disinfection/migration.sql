-- CreateEnum
CREATE TYPE "CleaningTargetType" AS ENUM ('MATERIEL', 'SURFACE');

-- CreateEnum
CREATE TYPE "CleaningFrequency" AS ENUM ('QUOTIDIENNE', 'HEBDOMADAIRE', 'MENSUELLE', 'TRIMESTRIELLE', 'ANNUELLE');

-- CreateTable
CREATE TABLE "CleaningPlan" (
    "id" SERIAL NOT NULL,
    "designation" TEXT NOT NULL,
    "targetType" "CleaningTargetType" NOT NULL,
    "location" TEXT,
    "product" TEXT NOT NULL,
    "frequency" "CleaningFrequency" NOT NULL,
    "instructions" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CleaningPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CleaningLog" (
    "id" SERIAL NOT NULL,
    "planId" INTEGER NOT NULL,
    "performedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "performedByName" TEXT NOT NULL,
    "productUsed" TEXT,
    "notes" TEXT,
    "recordedById" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CleaningLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CleaningVerification" (
    "id" SERIAL NOT NULL,
    "logId" INTEGER NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isConform" BOOLEAN NOT NULL DEFAULT true,
    "observation" TEXT,
    "verifiedById" INTEGER NOT NULL,

    CONSTRAINT "CleaningVerification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CleaningVerification_logId_key" ON "CleaningVerification"("logId");

-- AddForeignKey
ALTER TABLE "CleaningPlan" ADD CONSTRAINT "CleaningPlan_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CleaningLog" ADD CONSTRAINT "CleaningLog_planId_fkey" FOREIGN KEY ("planId") REFERENCES "CleaningPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CleaningLog" ADD CONSTRAINT "CleaningLog_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CleaningVerification" ADD CONSTRAINT "CleaningVerification_logId_fkey" FOREIGN KEY ("logId") REFERENCES "CleaningLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CleaningVerification" ADD CONSTRAINT "CleaningVerification_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
