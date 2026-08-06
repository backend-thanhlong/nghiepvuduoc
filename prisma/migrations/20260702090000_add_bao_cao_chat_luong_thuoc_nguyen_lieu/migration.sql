CREATE TABLE "BaoCaoChatLuongThuocNguyenLieu" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "kyBaoCao" TEXT NOT NULL,
    "tuNgay" TIMESTAMP(3) NOT NULL,
    "denNgay" TIMESTAMP(3) NOT NULL,
    "duLieu" JSONB NOT NULL,
    "trangThai" TEXT NOT NULL DEFAULT 'DRAFT',
    "trangThaiDuyet" TEXT NOT NULL DEFAULT 'PENDING',
    "lyDoTuChoi" TEXT,
    "ngayDuyet" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoChatLuongThuocNguyenLieu_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "BaoCaoChatLuongThuocNguyenLieu"
ADD CONSTRAINT "BaoCaoChatLuongThuocNguyenLieu_donViId_fkey"
FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
