-- CreateTable
CREATE TABLE "BaoCaoGiaTriThuoc" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "kyBaoCao" TEXT NOT NULL,
    "tuNgay" TIMESTAMP(3) NOT NULL,
    "denNgay" TIMESTAMP(3) NOT NULL,
    "thuocBietDuocGoc" BIGINT NOT NULL DEFAULT 0,
    "thuocGeneric" BIGINT NOT NULL DEFAULT 0,
    "thuocDuocLieu" BIGINT NOT NULL DEFAULT 0,
    "khangSinh" BIGINT NOT NULL DEFAULT 0,
    "vacXin" BIGINT NOT NULL DEFAULT 0,
    "sinhPham" BIGINT NOT NULL DEFAULT 0,
    "thuocPhongXa" BIGINT NOT NULL DEFAULT 0,
    "giaTriBHYT" BIGINT NOT NULL DEFAULT 0,
    "giaTriVienTro" BIGINT NOT NULL DEFAULT 0,
    "trangThai" TEXT NOT NULL DEFAULT 'DRAFT',
    "trangThaiDuyet" TEXT NOT NULL DEFAULT 'PENDING',
    "lyDoTuChoi" TEXT,
    "ngayDuyet" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoGiaTriThuoc_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BaoCaoGiaTriThuoc" ADD CONSTRAINT "BaoCaoGiaTriThuoc_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
