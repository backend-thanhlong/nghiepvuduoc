-- CreateTable
CREATE TABLE "BaoCaoThuocTrongNuoc" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "kyBaoCao" TEXT NOT NULL,
    "tuNgay" TIMESTAMP(3) NOT NULL,
    "denNgay" TIMESTAMP(3) NOT NULL,
    "soLuongThuocTrungThau" INTEGER NOT NULL DEFAULT 0,
    "soLuongThuocTrongNuocTrungThau" INTEGER NOT NULL DEFAULT 0,
    "tyLeMathangThuocTrongNuoc" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tongSoTienThuoc" BIGINT NOT NULL DEFAULT 0,
    "tongSoTienThuocTrongNuoc" BIGINT NOT NULL DEFAULT 0,
    "tyLeGiaTriThuocTrongNuoc" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trangThai" TEXT NOT NULL DEFAULT 'DRAFT',
    "trangThaiDuyet" TEXT NOT NULL DEFAULT 'PENDING',
    "lyDoTuChoi" TEXT,
    "ngayDuyet" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoThuocTrongNuoc_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BaoCaoThuocTrongNuoc" ADD CONSTRAINT "BaoCaoThuocTrongNuoc_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
