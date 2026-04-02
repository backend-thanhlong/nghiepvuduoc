---
description: Hướng dẫn Admin duyệt, từ chối và xóa báo cáo KCB
---

# Hướng dẫn Admin - Quản lý Báo cáo KCB

## Tổng quan

Admin có 3 thao tác chính:
1. **Đồng ý** (Approve): Duyệt báo cáo
2. **Từ chối** (Reject): Từ chối báo cáo với lý do
3. **Xóa** (Delete): Xóa báo cáo hoàn toàn

## Quyền hạn Admin

### Xem báo cáo
- Admin CHỈ thấy các báo cáo có trạng thái `SUBMITTED` (đã nộp)
- KHÔNG thấy báo cáo `DRAFT` của user

### Các trạng thái duyệt

1. **PENDING** (Chờ duyệt) - Màu vàng
   - Báo cáo mới nộp, chưa được xử lý
   - Hiển thị nút: **Đồng ý**, **Từ chối**, **Xóa**

2. **APPROVED** (Đã duyệt) - Màu xanh
   - Báo cáo đã được admin phê duyệt
   - Hiển thị nút: **Xóa** (only)

3. **REJECTED** (Đã từ chối) - Màu đỏ
   - Báo cáo bị từ chối, hiển thị lý do
   - Hiển thị nút: **Xóa** (only)

## Các thao tác

### 1. Duyệt báo cáo (Đồng ý)

**Điều kiện**: Báo cáo phải ở trạng thái `PENDING`

**Các bước**:
1. Tìm báo cáo cần duyệt (trạng thái "Chờ duyệt")
2. Click nút **"Đồng ý"** (màu xanh lá, icon ✓)
3. Xác nhận trong dialog popup
4. Hệ thống sẽ:
   - Chuyển trạng thái → `APPROVED`
   - Lưu ngày duyệt
   - Xóa lý do từ chối (nếu có)

**Server Action**: `approveReport(baoCaoId)`

### 2. Từ chối báo cáo

**Điều kiện**: Báo cáo phải ở trạng thái `PENDING`

**Các bước**:
1. Tìm báo cáo cần từ chối
2. Click nút **"Từ chối"** (màu đỏ, icon ✗)
3. Nhập lý do từ chối trong dialog (BẮT BUỘC)
4. Click **"Xác nhận từ chối"**
5. Hệ thống sẽ:
   - Chuyển trạng thái → `REJECTED`
   - Lưu lý do từ chối
   - Lưu ngày từ chối
   - Hiển thị lý do trên giao diện

**Server Action**: `rejectReport(baoCaoId, lyDoTuChoi)`

**Lưu ý**: 
- Lý do từ chối là bắt buộc
- Lý do sẽ hiển thị công khai cho user

### 3. Xóa báo cáo

**Điều kiện**: Admin có thể xóa BẤT KỲ báo cáo nào (mọi trạng thái)

**Các bước**:
1. Click nút **"Xóa"** (icon 🗑️)
2. Xác nhận trong dialog
3. Báo cáo sẽ bị xóa VĨNH VIỄN (không thể khôi phục)

**Server Action**: `adminDeleteReport(baoCaoId)`

**Lưu ý**: 
- Thao tác này không thể hoàn tác
- Cả user lẫn admin đều không thể khôi phục báo cáo đã xóa

## UI Components

### AdminReportActions Component

```tsx
<AdminReportActions
    reportId={report.id}
    trangThaiDuyet={report.trangThaiDuyet}
    isAdmin={session.user.role === 'ADMIN'}
/>
```

**Props**:
- `reportId`: ID của báo cáo
- `trangThaiDuyet`: Trạng thái duyệt (PENDING/APPROVED/REJECTED)
- `isAdmin`: User có phải admin không

**Hiển thị**:
- Nếu `isAdmin = false`: Không hiển thị gì
- Nếu `trangThaiDuyet = 'PENDING'`: Hiển thị 3 nút (Đồng ý, Từ chối, Xóa)
- Nếu `trangThaiDuyet = 'APPROVED' | 'REJECTED'`: Chỉ hiển thị nút Xóa

## Database Schema

```prisma
model BaoCaoCoSoKCB {
  // ... other fields
  
  // Report submission status
  trangThai         String   @default("DRAFT") // "DRAFT" or "SUBMITTED"
  
  // Admin approval workflow
  trangThaiDuyet    String   @default("PENDING") // "PENDING", "APPROVED", "REJECTED"
  lyDoTuChoi        String?  // Rejection reason
  ngayDuyet         DateTime? // Approval/rejection date
}
```

## Workflow hoàn chỉnh

```
User tạo báo cáo
    ↓
User hoàn thành (DRAFT)
    ↓
User nộp báo cáo (SUBMITTED + PENDING)
    ↓
Admin thấy báo cáo
    ↓
    ├─→ [Đồng ý] → APPROVED (ngày duyệt được lưu)
    ├─→ [Từ chối] → REJECTED (lý do + ngày từ chối)
    └─→ [Xóa] → Báo cáo bị xóa vĩnh viễn
```

## Security

### Authorization
- Tất cả admin actions đều kiểm tra: `session.user.role === 'ADMIN'`
- Nếu không phải admin → trả về lỗi
- User thường KHÔNG thể gọi các actions này

### Validation
- **Approve/Reject**: Chỉ áp dụng cho báo cáo SUBMITTED + PENDING
- **Reject**: Bắt buộc nhập lý do
- **Delete**: Admin có thể xóa mọi báo cáo

## Lưu ý quan trọng

1. **Không thể duyệt/từ chối lại**: Một khi báo cáo đã APPROVED hoặc REJECTED, admin chỉ có thể xóa
2. **Lý do từ chối công khai**: User sẽ thấy lý do từ chối
3. **Xóa vĩnh viễn**: Không có tính năng khôi phục
4. **Admin chỉ thấy SUBMITTED**: Draft reports của user không hiển thị cho admin
