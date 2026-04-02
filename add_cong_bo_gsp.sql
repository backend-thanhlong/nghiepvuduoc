CREATE TABLE IF NOT EXISTS "CongBoGSP" (
  "id" TEXT NOT NULL,
  "tenCoSo" TEXT NOT NULL,
  "diaChi" TEXT,
  "thoiDiemThongBao" TIMESTAMP(3),
  "phamViHoatDong" TEXT,
  "tepDinhKem" TEXT,
  "tenTepDinhKem" TEXT,
  "ghiChu" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CongBoGSP_pkey" PRIMARY KEY ("id")
);
