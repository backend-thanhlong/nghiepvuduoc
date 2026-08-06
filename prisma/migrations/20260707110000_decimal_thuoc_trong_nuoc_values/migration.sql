ALTER TABLE "BaoCaoThuocTrongNuoc"
ALTER COLUMN "tongSoTienThuoc" TYPE DECIMAL(20, 2) USING "tongSoTienThuoc"::DECIMAL(20, 2),
ALTER COLUMN "tongSoTienThuoc" SET DEFAULT 0,
ALTER COLUMN "tongSoTienThuocTrongNuoc" TYPE DECIMAL(20, 2) USING "tongSoTienThuocTrongNuoc"::DECIMAL(20, 2),
ALTER COLUMN "tongSoTienThuocTrongNuoc" SET DEFAULT 0;
