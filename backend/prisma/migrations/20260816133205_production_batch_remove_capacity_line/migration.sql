/*
  Warnings:

  - You are about to drop the column `capacity` on the `ProductionBatch` table. All the data in the column will be lost.
  - You are about to drop the column `line` on the `ProductionBatch` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ProductionBatch" DROP COLUMN "capacity",
DROP COLUMN "line";
