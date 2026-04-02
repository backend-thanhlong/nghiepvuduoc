INSERT INTO "DonVi" ("id", "maDonVi", "tenDonVi", "loaiDonVi", "nhomTuChu", "updatedAt") 
VALUES ('admin_unit_id', 'ADMIN', 'Quản trị hệ thống', 'ADMIN', 'ADMIN', NOW()) 
ON CONFLICT ("maDonVi") DO NOTHING;

INSERT INTO "TaiKhoan" ("id", "tenDangNhap", "matKhau", "role", "donViId", "updatedAt") 
VALUES ('admin_user_id', 'admin', '$2b$10$WaXr/grij3joO9i5I6h.w.HpJCIhPv.vV.7bH1y05x0tPSUsXiipa', 'ADMIN', (SELECT "id" FROM "DonVi" WHERE "maDonVi" = 'ADMIN'), NOW()) 
ON CONFLICT ("tenDangNhap") DO UPDATE SET "matKhau" = '$2b$10$WaXr/grij3joO9i5I6h.w.HpJCIhPv.vV.7bH1y05x0tPSUsXiipa';
