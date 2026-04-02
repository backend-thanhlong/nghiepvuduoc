/*
  Warnings:

  - Added the required column `kyBaoCao` to the `BaoCaoCoSoKCB` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable: Add column with default value first, then remove the default
ALTER TABLE "BaoCaoCoSoKCB" ADD COLUMN "kyBaoCao" TEXT NOT NULL DEFAULT 'KY_6_THANG';
ALTER TABLE "BaoCaoCoSoKCB" ALTER COLUMN "kyBaoCao" DROP DEFAULT;
