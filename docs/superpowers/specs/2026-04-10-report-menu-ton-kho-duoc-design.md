# Thiết kế: Di chuyển menu Tồn Kho Dược vào Báo cáo

## Mục tiêu

Đưa mục `Tồn Kho Dược` từ vị trí menu top-level riêng vào bên trong dropdown `Báo cáo` trên cả desktop và mobile.

## Bối cảnh hiện tại

- Desktop đang render thanh menu chính tại `src/components/Menubar.tsx`.
- Mobile đang render menu drawer tại `src/components/Navbar.tsx`.
- `Tồn Kho Dược` hiện là một mục đứng riêng ngoài dropdown `Báo cáo` ở cả hai nơi.
- `Tồn Kho Dược` và `Báo cáo mua sắm` cùng trỏ tới `https://khoduoc.nvdcantho.com`.

## Phạm vi

- Chuyển mục `Tồn Kho Dược` vào nhóm `Báo cáo` trên desktop.
- Chuyển mục `Tồn Kho Dược` vào nhóm `Báo cáo` trên mobile.
- Giữ lại mục `Báo cáo mua sắm`.
- Giữ nguyên URL, nhãn hiển thị và hành vi mở tab mới.

## Ngoài phạm vi

- Không đổi URL `https://khoduoc.nvdcantho.com`.
- Không gộp `Tồn Kho Dược` với `Báo cáo mua sắm`.
- Không đổi thứ tự hoặc cấu trúc các menu khác ngoài phần cần thiết để chèn mục mới.
- Không thêm phân quyền mới.

## Thiết kế thực hiện

### Desktop

Tại `src/components/Menubar.tsx`:

- xóa mục top-level `Tồn Kho Dược`,
- thêm một `DropdownMenuItem` mới trong dropdown `Báo cáo`,
- mục mới dùng cùng URL ngoài hệ thống, `target="_blank"` và `rel="noopener noreferrer"`.

### Mobile

Tại `src/components/Navbar.tsx`:

- xóa mục standalone `Tồn Kho Dược` ở menu drawer,
- thêm link `Tồn Kho Dược` vào nhóm accordion `Báo cáo`,
- giữ cùng kiểu hiển thị với các link ngoài hệ thống hiện có trong nhóm này.

## Thứ tự hiển thị

Mục `Tồn Kho Dược` sẽ xuất hiện trong nhóm `Báo cáo` sau `Báo cáo mua sắm` và trước `Báo cáo ADR`.

## Kiểm thử chấp nhận

- Desktop không còn thấy `Tồn Kho Dược` là mục top-level riêng.
- Mobile không còn thấy `Tồn Kho Dược` là mục riêng ngoài nhóm `Báo cáo`.
- Dropdown `Báo cáo` trên desktop có thêm mục `Tồn Kho Dược`.
- Nhóm `Báo cáo` trên mobile có thêm mục `Tồn Kho Dược`.
- `Tồn Kho Dược` vẫn mở đúng `https://khoduoc.nvdcantho.com` ở tab mới.
- `Báo cáo mua sắm` vẫn còn nguyên và tiếp tục hoạt động.

## Tiêu chí hoàn thành

- Người dùng truy cập được `Tồn Kho Dược` từ menu `Báo cáo` trên cả desktop và mobile.
- Không còn đường dẫn top-level riêng cho `Tồn Kho Dược`.
- Không có thay đổi ngoài phạm vi menu này.
