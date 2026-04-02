-- CreateTable
CREATE TABLE "DonVi" (
    "id" TEXT NOT NULL,
    "maDonVi" TEXT NOT NULL,
    "tenDonVi" TEXT NOT NULL,
    "nhomTuChu" TEXT,
    "loaiDonVi" TEXT NOT NULL,
    "diaChi" TEXT,
    "nguoiPhuTrach" TEXT,
    "email" TEXT,
    "dienThoai" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DonVi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaiKhoan" (
    "id" TEXT NOT NULL,
    "tenDangNhap" TEXT NOT NULL,
    "matKhau" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "donViId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaiKhoan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BaoCaoKSDB" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "doiTuong" TEXT NOT NULL,
    "kyBaoCao" TEXT NOT NULL,
    "noiDung" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoKSDB_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BaoCaoTT25" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "kyBaoCao" TEXT NOT NULL,
    "noiDung" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoTT25_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BaoCaoQuiDinh" (
    "id" TEXT NOT NULL,
    "loaiBaoCao" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "noiDung" TEXT NOT NULL,
    "linkBaoCao" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoQuiDinh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BaoCaoCoSoKCB" (
    "id" TEXT NOT NULL,
    "donViId" TEXT NOT NULL,
    "tuNgay" TIMESTAMP(3) NOT NULL,
    "denNgay" TIMESTAMP(3) NOT NULL,
    "tenCoSo" TEXT NOT NULL,
    "soVanBan" TEXT NOT NULL,
    "daiDienDonVi" TEXT NOT NULL,
    "ngayBaoCao" TIMESTAMP(3) NOT NULL,
    "nguoiKy" TEXT,
    "pdfUrl" TEXT,
    "signed" BOOLEAN NOT NULL DEFAULT false,
    "trangThai" TEXT NOT NULL DEFAULT 'DRAFT',
    "trangThaiDuyet" TEXT NOT NULL DEFAULT 'PENDING',
    "lyDoTuChoi" TEXT,
    "ngayDuyet" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaoCaoCoSoKCB_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThuocTonKho" (
    "id" TEXT NOT NULL,
    "baoCaoId" TEXT NOT NULL,
    "stt" INTEGER NOT NULL,
    "hoatChat" TEXT NOT NULL,
    "tenThuoc" TEXT NOT NULL,
    "dangBaoChe" TEXT NOT NULL,
    "nongDoHamLuong" TEXT NOT NULL,
    "quyCachDongGoi" TEXT NOT NULL,
    "donViTinh" TEXT NOT NULL,
    "tonKhoKyTruoc" BIGINT NOT NULL DEFAULT 0,
    "nhapTrongKy" BIGINT NOT NULL DEFAULT 0,
    "tongSo" BIGINT NOT NULL DEFAULT 0,
    "xuatTrongKy" BIGINT NOT NULL DEFAULT 0,
    "haoHut" BIGINT NOT NULL DEFAULT 0,
    "tonKhoCuoiKy" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThuocTonKho_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChucNangNhiemVu" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "noiDung" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChucNangNhiemVu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SoDoToChuc" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SoDoToChuc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThongTinLienHe" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "noiDung" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThongTinLienHe_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DonVi_maDonVi_key" ON "DonVi"("maDonVi");

-- CreateIndex
CREATE UNIQUE INDEX "TaiKhoan_tenDangNhap_key" ON "TaiKhoan"("tenDangNhap");

-- CreateIndex
CREATE UNIQUE INDEX "TaiKhoan_donViId_key" ON "TaiKhoan"("donViId");

-- AddForeignKey
ALTER TABLE "TaiKhoan" ADD CONSTRAINT "TaiKhoan_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BaoCaoKSDB" ADD CONSTRAINT "BaoCaoKSDB_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BaoCaoTT25" ADD CONSTRAINT "BaoCaoTT25_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BaoCaoCoSoKCB" ADD CONSTRAINT "BaoCaoCoSoKCB_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "DonVi"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThuocTonKho" ADD CONSTRAINT "ThuocTonKho_baoCaoId_fkey" FOREIGN KEY ("baoCaoId") REFERENCES "BaoCaoCoSoKCB"("id") ON DELETE CASCADE ON UPDATE CASCADE;
