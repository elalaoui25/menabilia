/*
  Warnings:

  - You are about to drop the column `client` on the `ProductionBatch` table. All the data in the column will be lost.
  - You are about to drop the column `sheetNumber` on the `ProductionBatch` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ProductionBatch" DROP COLUMN "client",
DROP COLUMN "sheetNumber";
