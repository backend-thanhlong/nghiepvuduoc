-- CreateTable
CREATE TABLE IF NOT EXISTS "HomePageCard" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "moTa" TEXT NOT NULL,
    "nhanNhom" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "thuTuHienThi" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomePageCard_pkey" PRIMARY KEY ("id")
);

-- Insert initial homepage cards
INSERT INTO "HomePageCard" (
    "id",
    "tieuDe",
    "moTa",
    "nhanNhom",
    "link",
    "thuTuHienThi",
    "createdAt",
    "updatedAt"
)
VALUES
    (
        'homepage-card-ksdb-business',
        'KSDB - Cơ sở kinh doanh dược',
        'Tra cứu quy định và mở biểu mẫu báo cáo cho cơ sở kinh doanh dược.',
        'KSDB',
        '/bao-cao/ksdb/business',
        1,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-ksdb-medical',
        'KSDB - Cơ sở khám chữa bệnh',
        'Lập và theo dõi báo cáo thuốc kiểm soát đặc biệt của cơ sở khám chữa bệnh.',
        'KSDB',
        '/bao-cao/ksdb/medical',
        2,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-tt25-dashboard',
        'TT25 - Dashboard',
        'Xem tổng quan và phân tích dữ liệu báo cáo TT25.',
        'TT25',
        '/bao-cao/tt25/dashboard',
        3,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-tt25-nhan-luc-dls',
        'TT25 - Nhân lực DLS',
        'Báo cáo tình hình nhân lực dược lâm sàng của đơn vị.',
        'TT25',
        '/bao-cao/tt25/nhan-luc-dls',
        4,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-tt25-gia-tri-thuoc',
        'TT25 - Giá trị thuốc đã sử dụng',
        'Báo cáo số liệu giá trị thuốc đã sử dụng.',
        'TT25',
        '/bao-cao/tt25/gia-tri-thuoc',
        5,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-tt25-thuoc-trong-nuoc',
        'TT25 - Tình hình sử dụng thuốc trong nước',
        'Báo cáo tỷ lệ và giá trị sử dụng thuốc trong nước.',
        'TT25',
        '/bao-cao/tt25/thuoc-trong-nuoc',
        6,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-tt25-he-thong-cung-ung',
        'TT25 - Hệ thống cung ứng',
        'Báo cáo thông tin hệ thống cung ứng thuốc.',
        'TT25',
        '/bao-cao/tt25/he-thong-cung-ung',
        7,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        'homepage-card-bao-cao-adr',
        'Báo cáo ADR',
        'Mở hệ thống báo cáo ADR ở trang ngoài.',
        'Ngoài hệ thống',
        'https://adr-liart.vercel.app/',
        8,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    )
ON CONFLICT ("id") DO NOTHING;
