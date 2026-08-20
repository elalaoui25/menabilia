-- CreateEnum
CREATE TYPE "EmployeeCategory" AS ENUM ('USINE', 'ADMINISTRATION', 'STOCK', 'SAV', 'COMMERCIAUX');

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "category" "EmployeeCategory" NOT NULL DEFAULT 'USINE';

-- AlterTable
ALTER TABLE "RecruitmentRequest" ADD COLUMN     "department" "EmployeeCategory" NOT NULL DEFAULT 'USINE';
