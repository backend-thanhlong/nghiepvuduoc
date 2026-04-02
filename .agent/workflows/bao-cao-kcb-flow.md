---
description: Hướng dẫn quy trình báo cáo Cơ sở khám chữa bệnh (KCB) với 2 bước: Hoàn thành và Nộp báo cáo
---

# Quy trình Báo cáo Cơ sở Khám Chữa Bệnh (KCB)

## Tổng quan

Hệ thống báo cáo KCB được thiết kế với 2 giai đoạn riêng biệt:

1. **Hoàn thành báo cáo** (DRAFT): User lưu báo cáo, admin CHƯA thấy
2. **Nộp báo cáo** (SUBMITTED): Admin nhận được báo cáo

## Luồng công việc

### Bước 1: Điền thông tin chung
- Từ ngày / Đến ngày
- Tên cơ sở
- Số văn bản
- Đại diện đơn vị
- Ngày báo cáo

### Bước 2: Nhập dữ liệu thuốc tồn kho
- Thêm các dòng thuốc với thông tin:
  - Hoạt chất
  - Tên thuốc
  - Dạng bào chế
  - Nồng độ hàm lượng
  - Quy cách đóng gói
  - Đơn vị tính
  - Số lượng (tồn kho, nhập, xuất, hao hụt...)

### Bước 3: Xem trước và Nộp báo cáo

#### A. Hoàn thành báo cáo (Bước đầu tiên - BẮT BUỘC)
1. Nhập tên người ký
2. Click nút **"Hoàn thành"** (màu xanh dương)
3. Hệ thống sẽ:
   - Tạo file PDF của báo cáo
   - Upload lên MinIO storage
   - Lưu trạng thái `DRAFT`
   - **Admin CHƯA thấy báo cáo này**
4. Thông báo: "Hoàn thành báo cáo! Bạn có thể nộp báo cáo sau."

#### B. Nộp báo cáo (Bước thứ hai)
1. Click nút **"Nộp báo cáo"** (màu xanh lá, chỉ hiện khi đã hoàn thành)
2. Hệ thống sẽ:
   - Chuyển trạng thái từ `DRAFT` → `SUBMITTED`
   - **Admin BẮT ĐẦU nhìn thấy báo cáo**
3. Thông báo: "Đã nộp báo cáo thành công! Admin sẽ nhận được báo cáo của bạn."

## Quyền hạn

### User (Đơn vị báo cáo)
- Xem tất cả các báo cáo của đơn vị mình (cả DRAFT và SUBMITTED)
- Có thể xóa báo cáo ở trạng thái DRAFT
- KHÔNG thể xóa báo cáo đã nộp (SUBMITTED)

### Admin
- Chỉ xem các báo cáo ở trạng thái SUBMITTED
- KHÔNG thấy các báo cáo DRAFT của user

## Database Schema

```prisma
model BaoCaoCoSoKCB {
  id                String   @id @default(cuid())
  donViId           String
  
  // Step 1: General Information
  tuNgay            DateTime
  denNgay           DateTime
  tenCoSo           String
  soVanBan          String
  daiDienDonVi      String
  ngayBaoCao        DateTime
  nguoiKy           String?
  
  // Step 3: PDF metadata
  pdfUrl            String?
  signed            Boolean  @default(false)
  
  // Report status
  trangThai         String   @default("DRAFT") // "DRAFT" or "SUBMITTED"
  
  // Relationships
  donVi             DonVi    @relation(...)
  thuocTonKho       ThuocTonKho[]
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

## Server Actions

### `completeReport(baoCaoId, nguoiKy)`
- Lưu trạng thái DRAFT
- Set signed = true
- Admin CHƯA thấy

### `submitReport(baoCaoId)`
- Chuyển trạng thái → SUBMITTED
- Admin BẮT ĐẦU thấy
- Yêu cầu: Báo cáo phải đã hoàn thành (signed = true)

### `getReportsByDonVi()`
- **Admin**: Chỉ lấy báo cáo SUBMITTED
- **User**: Lấy tất cả báo cáo của đơn vị

## Lưu ý quan trọng

1. **Thứ tự bắt buộc**: Phải "Hoàn thành" trước khi "Nộp báo cáo"
2. **Không thể hoàn thành lại**: Nút "Hoàn thành" sẽ bị disable sau khi đã click
3. **Không thể xóa sau khi nộp**: Báo cáo SUBMITTED không thể xóa
4. **Admin không thấy draft**: Chỉ báo cáo SUBMITTED mới hiển thị cho admin
