-- CreateEnum
CREATE TYPE "CleaningVerificationStatus" AS ENUM ('CONFORME', 'NON_CONFORME', 'NON_FAIT');

-- AlterTable: add new status column, backfill from isConform, drop the old column
ALTER TABLE "CleaningVerification" ADD COLUMN "status" "CleaningVerificationStatus" NOT NULL DEFAULT 'CONFORME';

UPDATE "CleaningVerification" SET "status" = CASE WHEN "isConform" THEN 'CONFORME' ELSE 'NON_CONFORME' END::"CleaningVerificationStatus";

ALTER TABLE "CleaningVerification" DROP COLUMN "isConform";
