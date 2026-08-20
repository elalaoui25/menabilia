-- CreateEnum
CREATE TYPE "RecruitmentType" AS ENUM ('REMPLACEMENT', 'NOUVEAU_POSTE', 'REORGANISATION');

-- CreateEnum
CREATE TYPE "RecruitmentStatus" AS ENUM ('EN_ATTENTE', 'VALIDEE_RH', 'APPROUVEE_DG', 'REFUSEE', 'TRANSFEREE');

-- CreateEnum
CREATE TYPE "RecruitmentDocType" AS ENUM ('FICHE_RENSEIGNEMENT', 'GRILLE_SELECTION', 'LETTRE_MUTATION', 'EVALUATION_ESSAI', 'DOSSIER_PERSONNEL', 'PLAN_INTEGRATION');

-- CreateTable
CREATE TABLE "RecruitmentRequest" (
    "id" SERIAL NOT NULL,
    "requestDate" TIMESTAMP(3) NOT NULL,
    "requestedByName" TEXT NOT NULL,
    "sources" TEXT,
    "jobTitle" TEXT NOT NULL,
    "mission" TEXT,
    "trainingLevel" TEXT,
    "experienceRequired" TEXT,
    "productionHeadcount" TEXT,
    "requestType" "RecruitmentType" NOT NULL,
    "status" "RecruitmentStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "rhVisaByName" TEXT,
    "rhVisaAt" TIMESTAMP(3),
    "dgApprovalByName" TEXT,
    "dgApprovalAt" TIMESTAMP(3),
    "rejectionNotes" TEXT,
    "linkedEmployeeId" INTEGER,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecruitmentRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentAttachment" (
    "id" SERIAL NOT NULL,
    "requestId" INTEGER NOT NULL,
    "docType" "RecruitmentDocType" NOT NULL,
    "file" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecruitmentAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentRequest_linkedEmployeeId_key" ON "RecruitmentRequest"("linkedEmployeeId");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentAttachment_requestId_docType_key" ON "RecruitmentAttachment"("requestId", "docType");

-- AddForeignKey
ALTER TABLE "RecruitmentRequest" ADD CONSTRAINT "RecruitmentRequest_linkedEmployeeId_fkey" FOREIGN KEY ("linkedEmployeeId") REFERENCES "Employee"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentRequest" ADD CONSTRAINT "RecruitmentRequest_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentAttachment" ADD CONSTRAINT "RecruitmentAttachment_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "RecruitmentRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
