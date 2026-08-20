-- CreateEnum
CREATE TYPE "EmployeeHealthStatus" AS ENUM ('APTE', 'INAPTE', 'APTE_AVEC_RESERVES');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('ACTIF', 'OBSOLETE');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('PLANIFIE', 'REALISE', 'CLOTURE');

-- CreateTable
CREATE TABLE "Employee" (
    "id" SERIAL NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "position" TEXT,
    "startDate" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployeeHealthCheck" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "checkDate" TIMESTAMP(3) NOT NULL,
    "status" "EmployeeHealthStatus" NOT NULL,
    "nextCheckDate" TIMESTAMP(3),
    "notes" TEXT,
    "recordedById" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmployeeHealthCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployeeTraining" (
    "id" SERIAL NOT NULL,
    "employeeId" INTEGER NOT NULL,
    "topic" TEXT NOT NULL,
    "trainingDate" TIMESTAMP(3) NOT NULL,
    "trainer" TEXT,
    "durationHours" DOUBLE PRECISION,
    "notes" TEXT,
    "recordedById" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmployeeTraining_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityDocument" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "reference" TEXT,
    "version" TEXT NOT NULL,
    "category" TEXT,
    "status" "DocumentStatus" NOT NULL DEFAULT 'ACTIF',
    "approvedBy" TEXT,
    "approvedDate" TIMESTAMP(3),
    "file" TEXT,
    "fileOriginalName" TEXT,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QualityDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InternalAudit" (
    "id" SERIAL NOT NULL,
    "auditDate" TIMESTAMP(3) NOT NULL,
    "scope" TEXT NOT NULL,
    "auditor" TEXT NOT NULL,
    "findings" TEXT,
    "status" "AuditStatus" NOT NULL DEFAULT 'PLANIFIE',
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InternalAudit_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeHealthCheck" ADD CONSTRAINT "EmployeeHealthCheck_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeHealthCheck" ADD CONSTRAINT "EmployeeHealthCheck_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeTraining" ADD CONSTRAINT "EmployeeTraining_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeTraining" ADD CONSTRAINT "EmployeeTraining_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityDocument" ADD CONSTRAINT "QualityDocument_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InternalAudit" ADD CONSTRAINT "InternalAudit_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
