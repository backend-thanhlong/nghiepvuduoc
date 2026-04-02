-- CreateTable
CREATE TABLE "BaoCaoNhanLucDLS" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "namBaoCao" INTEGER NOT NULL,
    "ngayBaoCao" TIMESTAMP(3) NOT NULL,
    "sauDaiHoc" INTEGER NOT NULL,
    "daiHocDuoc" INTEGER NOT NULL,
    "khac" TEXT,
    "soLuongKiemNhiem" INTEGER NOT NULL,
    "soLuongCoChungChi" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoNhanLucDLS_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BaoCaoNhanLucDLS" ADD CONSTRAINT "BaoCaoNhanLucDLS_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
