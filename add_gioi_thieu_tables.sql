-- Add new Introduction menu tables
CREATE TABLE IF NOT EXISTS "ChucNangNhiemVu" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "noiDung" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChucNangNhiemVu_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SoDoToChuc" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SoDoToChuc_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ThongTinLienHe" (
    "id" TEXT NOT NULL,
    "tieuDe" TEXT NOT NULL,
    "noiDung" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThongTinLienHe_pkey" PRIMARY KEY ("id")
);

-- Insert migration record
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at", "started_at", "applied_steps_count")
VALUES (
    gen_random_uuid()::text,
    '3e7f8c9d2a4b1e6f5c8a9d2b4e7f1c3a5b8d2e4',
    NOW(),
    '20260112102742_add_gioi_thieu_tables',
    NULL,
    NULL,
    NOW(),
    1
) ON CONFLICT DO NOTHING;
