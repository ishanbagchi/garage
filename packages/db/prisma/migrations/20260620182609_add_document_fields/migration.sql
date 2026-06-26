/*
  Warnings:

  - You are about to drop the column `fileUrl` on the `Document` table. All the data in the column will be lost.
  - Added the required column `fileKey` to the `Document` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mimeType` to the `Document` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Document" DROP COLUMN "fileUrl",
ADD COLUMN     "confirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fileKey" TEXT NOT NULL,
ADD COLUMN     "issuingAuthority" TEXT,
ADD COLUMN     "mimeType" TEXT NOT NULL,
ADD COLUMN     "ocrStatus" TEXT NOT NULL DEFAULT 'pending';
