/*
  Warnings:

  - Added the required column `receivedByName` to the `MaterialReceipt` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "MaterialReceipt" ADD COLUMN     "receivedByName" TEXT NOT NULL;
