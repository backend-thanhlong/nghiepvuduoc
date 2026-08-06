INSERT INTO "DonVi" ("id", "maDonVi", "tenDonVi", "loaiDonVi", "nhomTuChu", "updatedAt") 
VALUES ('admin_unit_id', 'ADMIN', 'Quản trị hệ thống', 'ADMIN', 'ADMIN', NOW()) 
ON CONFLICT ("maDonVi") DO NOTHING;

INSERT INTO "TaiKhoan" ("id", "tenDangNhap", "matKhau", "role", "donViId", "updatedAt") 
VALUES ('admin_user_id', 'admin', '$2b$10$pa1u74BugqN0nyKTnDww7excuisks1s0ODd.Kc/oK3QVTaXl4aePm', 'ADMIN', (SELECT "id" FROM "DonVi" WHERE "maDonVi" = 'ADMIN'), NOW())
ON CONFLICT ("tenDangNhap") DO NOTHING;
