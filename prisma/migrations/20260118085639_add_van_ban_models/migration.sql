-- CreateTable
CREATE TABLE "VanBanQuyPhamPhapLuat" (
    "id" TEXT NOT NULL,
    "kyHieu" TEXT NOT NULL,
    "trichYeu" TEXT NOT NULL,
    "coQuanBanHanh" TEXT NOT NULL,
    "ngayBanHanh" TIMESTAMP(3) NOT NULL,
    "tepDinhKem" TEXT,
    "tenTepDinhKem" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VanBanQuyPhamPhapLuat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VanBanChiDao" (
    "id" TEXT NOT NULL,
    "kyHieu" TEXT NOT NULL,
    "trichYeu" TEXT NOT NULL,
    "coQuanBanHanh" TEXT NOT NULL,
    "ngayBanHanh" TIMESTAMP(3) NOT NULL,
    "tepDinhKem" TEXT,
    "tenTepDinhKem" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VanBanChiDao_pkey" PRIMARY KEY ("id")
);
