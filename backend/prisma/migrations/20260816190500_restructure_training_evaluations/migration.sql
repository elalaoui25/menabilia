-- CreateEnum
CREATE TYPE "EvalRating4" AS ENUM ('PAS_DU_TOUT', 'PEU', 'MOYEN', 'TOUT_A_FAIT');

-- CreateEnum
CREATE TYPE "MasteryLevel" AS ENUM ('BIEN_MAITRISEE', 'MAITRISEE', 'PEU_MAITRISEE', 'NON_MAITRISEE');

-- AlterTable: drop the old flat score/comment fields, add richer cold-eval free-text fields
ALTER TABLE "TrainingAttendee"
  DROP COLUMN "hotEvalScore",
  DROP COLUMN "hotEvalComment",
  DROP COLUMN "coldEvalScore",
  DROP COLUMN "coldEvalComment",
  ADD COLUMN "coldEvalObservations" TEXT,
  ADD COLUMN "coldEvalRHAppreciation" TEXT,
  ADD COLUMN "coldEvalQualityVisa" TEXT,
  ADD COLUMN "coldEvalRHVisa" TEXT;

-- CreateTable
CREATE TABLE "HotEvalAnswer" (
    "id" SERIAL NOT NULL,
    "attendeeId" INTEGER NOT NULL,
    "section" TEXT NOT NULL,
    "criterion" TEXT NOT NULL,
    "rating" "EvalRating4" NOT NULL,

    CONSTRAINT "HotEvalAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ColdEvalObjective" (
    "id" SERIAL NOT NULL,
    "attendeeId" INTEGER NOT NULL,
    "objective" TEXT NOT NULL,
    "masteryLevel" "MasteryLevel" NOT NULL,

    CONSTRAINT "ColdEvalObjective_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "HotEvalAnswer" ADD CONSTRAINT "HotEvalAnswer_attendeeId_fkey" FOREIGN KEY ("attendeeId") REFERENCES "TrainingAttendee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ColdEvalObjective" ADD CONSTRAINT "ColdEvalObjective_attendeeId_fkey" FOREIGN KEY ("attendeeId") REFERENCES "TrainingAttendee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
