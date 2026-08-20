-- CreateEnum
CREATE TYPE "ProductionStage" AS ENUM ('PESEE', 'MELANGE', 'CONDITIONNEMENT', 'CONTROLE_FINAL');

-- AlterTable
ALTER TABLE "ProductionBatch" ADD COLUMN     "stage" "ProductionStage" NOT NULL DEFAULT 'PESEE';
