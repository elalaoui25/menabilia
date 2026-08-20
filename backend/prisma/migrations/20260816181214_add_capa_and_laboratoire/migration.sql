-- CreateEnum
CREATE TYPE "NonConformitySource" AS ENUM ('RECEPTION', 'PRODUCTION', 'NETTOYAGE', 'LABORATOIRE', 'MATERIEL', 'ETALONNAGE', 'AUTRE');

-- CreateEnum
CREATE TYPE "NonConformitySeverity" AS ENUM ('MINEURE', 'MAJEURE', 'CRITIQUE');

-- CreateEnum
CREATE TYPE "NonConformityStatus" AS ENUM ('OUVERTE', 'ACTION_EN_COURS', 'CLOTUREE');

-- CreateEnum
CREATE TYPE "ActionStatus" AS ENUM ('PLANIFIEE', 'EN_COURS', 'TERMINEE');

-- CreateEnum
CREATE TYPE "LabTestStatus" AS ENUM ('A_TESTER', 'CONFORME', 'NON_CONFORME');

-- CreateTable
CREATE TABLE "NonConformity" (
    "id" SERIAL NOT NULL,
    "source" "NonConformitySource" NOT NULL,
    "referenceLabel" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "NonConformitySeverity" NOT NULL DEFAULT 'MINEURE',
    "status" "NonConformityStatus" NOT NULL DEFAULT 'OUVERTE',
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "detectedById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NonConformity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CorrectiveAction" (
    "id" SERIAL NOT NULL,
    "nonConformityId" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "responsible" TEXT,
    "dueDate" TIMESTAMP(3),
    "completedDate" TIMESTAMP(3),
    "isEffective" BOOLEAN,
    "effectivenessNotes" TEXT,
    "status" "ActionStatus" NOT NULL DEFAULT 'PLANIFIEE',
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CorrectiveAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabSamplingPlan" (
    "id" SERIAL NOT NULL,
    "productionBatchId" INTEGER NOT NULL,
    "parameter" TEXT NOT NULL,
    "specification" TEXT NOT NULL,
    "method" TEXT,
    "sampleSize" TEXT,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabSamplingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabResult" (
    "id" SERIAL NOT NULL,
    "planId" INTEGER NOT NULL,
    "resultValue" TEXT NOT NULL,
    "status" "LabTestStatus" NOT NULL DEFAULT 'A_TESTER',
    "interpretation" TEXT,
    "testedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "testedById" INTEGER NOT NULL,
    "nonConformityId" INTEGER,

    CONSTRAINT "LabResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LabResult_nonConformityId_key" ON "LabResult"("nonConformityId");

-- AddForeignKey
ALTER TABLE "NonConformity" ADD CONSTRAINT "NonConformity_detectedById_fkey" FOREIGN KEY ("detectedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorrectiveAction" ADD CONSTRAINT "CorrectiveAction_nonConformityId_fkey" FOREIGN KEY ("nonConformityId") REFERENCES "NonConformity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CorrectiveAction" ADD CONSTRAINT "CorrectiveAction_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabSamplingPlan" ADD CONSTRAINT "LabSamplingPlan_productionBatchId_fkey" FOREIGN KEY ("productionBatchId") REFERENCES "ProductionBatch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabSamplingPlan" ADD CONSTRAINT "LabSamplingPlan_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabResult" ADD CONSTRAINT "LabResult_planId_fkey" FOREIGN KEY ("planId") REFERENCES "LabSamplingPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabResult" ADD CONSTRAINT "LabResult_testedById_fkey" FOREIGN KEY ("testedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
