# Thiết kế: Quản trị thẻ Trang chủ

## Mục tiêu

Cho phép admin quản trị các thẻ hiển thị tại trang chủ, bao gồm:

- thêm thẻ mới,
- chỉnh sửa thẻ,
- xóa thẻ,
- sắp xếp thứ tự hiển thị,
- gắn link cho từng thẻ.

Sau thay đổi này, dữ liệu thẻ trang chủ không còn hard-code trong code frontend mà được quản lý tập trung từ khu vực quản trị.

## Bối cảnh hiện tại

- Trang chủ tại `src/app/page.tsx` đang render danh sách thẻ từ một mảng `reportShortcuts` hard-code.
- Hệ thống đã có khu vực `Quản trị` chỉ cho người dùng role `ADMIN`.
- Các module quản trị hiện tại đang dùng Prisma để lưu dữ liệu và server actions để thao tác CRUD.

## Phạm vi

- Thêm cấu trúc dữ liệu mới để lưu thẻ trang chủ.
- Thêm màn `Quản trị Trang chủ` trong khu vực admin.
- Cập nhật trang chủ public để đọc dữ liệu từ database.
- Cho phép admin thêm, sửa, xóa và sắp xếp thứ tự các thẻ.
- Giữ nguyên giao diện tổng thể của section `Các báo cáo nhanh` trên trang chủ.

## Ngoài phạm vi

- Không thêm trường `ẩn/hiện`.
- Không thêm cờ `mở tab mới`.
- Không thêm icon riêng, màu riêng hoặc kiểu thẻ riêng cho từng bản ghi.
- Không thay đổi các route báo cáo hiện có.
- Không thay đổi logic xác thực ngoài việc bổ sung menu và màn quản trị mới trong khu vực `/quan-tri`.

## Mô hình dữ liệu

Thêm model Prisma mới để lưu từng thẻ trang chủ.

### Model đề xuất

`HomePageCard`

- `id`: khóa chính.
- `tieuDe`: tiêu đề thẻ.
- `moTa`: mô tả ngắn hiển thị trên thẻ.
- `nhanNhom`: nhãn nhóm hiển thị ở đầu thẻ.
- `link`: đường dẫn điều hướng khi bấm vào thẻ.
- `thuTuHienThi`: số nguyên dùng để sắp xếp.
- `createdAt`: thời điểm tạo.
- `updatedAt`: thời điểm cập nhật.

## Quy tắc dữ liệu

- Cả 4 trường nghiệp vụ đều bắt buộc:
  - `tieuDe`
  - `moTa`
  - `nhanNhom`
  - `link`
- `link` cho phép:
  - đường dẫn nội bộ như `/bao-cao/tt25/dashboard`
  - liên kết ngoài như `https://adr-liart.vercel.app/`
- Danh sách trang chủ được sắp theo `thuTuHienThi asc`.
- Khi tạo mới, thẻ mới sẽ được thêm vào cuối danh sách bằng cách lấy `thuTuHienThi` lớn nhất hiện có cộng 1.

## Hành vi trang chủ public

- Trang chủ tại `src/app/page.tsx` bỏ hoàn toàn mảng dữ liệu hard-code hiện tại.
- Section `Các báo cáo nhanh` sẽ lấy dữ liệu từ bảng `HomePageCard`.
- Giao diện thẻ giữ nguyên phong cách hiện tại:
  - nền trắng,
  - bo góc,
  - shadow nhẹ,
  - nhấn màu xanh,
  - responsive 1 cột trên mobile, 2 cột trên tablet, 3 cột trên desktop lớn.
- Khi người dùng bấm thẻ:
  - nếu `link` là đường dẫn nội bộ, dùng `next/link` và mở trong cùng tab,
  - nếu `link` là URL tuyệt đối, render thẻ bằng thẻ `a`, mở tab mới với `target="_blank"` và `rel="noopener noreferrer"`.
- Admin không quản lý hành vi mở tab. Hệ thống tự suy ra từ định dạng `link`.
- Nếu chưa có dữ liệu, section vẫn hiển thị và báo `Chưa có thẻ nào`.

## Màn Quản trị Trang chủ

### Vị trí

- Tạo trang mới tại `src/app/quan-tri/trang-chu/page.tsx`.
- Bổ sung mục `Quản trị Trang chủ` vào menu `Quản trị` ở:
  - `src/components/Menubar.tsx`
  - `src/components/Navbar.tsx`

### Quyền truy cập

- Chỉ người dùng `ADMIN` được truy cập.
- Dùng luôn cơ chế bảo vệ route `/quan-tri` đã có trong `src/auth.config.ts`.

### Bố cục màn hình

Trang quản trị hiển thị:

- tiêu đề trang `Quản trị Trang chủ`,
- nút `Thêm mới`,
- bảng danh sách các thẻ hiện có.

### Cột dữ liệu

Bảng danh sách gồm các cột:

- `Thứ tự`
- `Tiêu đề`
- `Nhãn nhóm`
- `Link`
- `Ngày cập nhật`
- `Thao tác`

### Form thêm và sửa

Form dùng lại cùng một giao diện cho cả thêm mới và chỉnh sửa, gồm 4 trường:

- `Tiêu đề`
- `Mô tả`
- `Nhãn nhóm`
- `Link`

Hành vi:

- `Thêm mới`: tạo bản ghi mới ở cuối danh sách.
- `Sửa`: cập nhật lại 4 trường của bản ghi hiện có.
- `Xóa`: yêu cầu xác nhận trước khi xóa.

## Sắp xếp thứ tự

Admin sắp xếp bằng nút `Lên` và `Xuống` trên từng dòng.

### Cách hoạt động

- `Lên`: đổi `thuTuHienThi` với phần tử đứng ngay trước nó.
- `Xuống`: đổi `thuTuHienThi` với phần tử đứng ngay sau nó.
- Thẻ đầu danh sách không có thao tác `Lên`.
- Thẻ cuối danh sách không có thao tác `Xuống`.

### Lý do chọn cách này

- Phù hợp codebase hiện tại hơn kéo-thả.
- Ít phụ thuộc JS phức tạp.
- Rủi ro thấp hơn cho một màn CRUD admin đơn giản.
- Đáp ứng đủ yêu cầu admin tự sắp xếp thứ tự hiển thị.

## Server actions

Tạo file action mới, dự kiến `src/lib/actions/trang-chu.ts`, bao gồm:

- lấy danh sách thẻ cho public homepage,
- lấy danh sách thẻ cho admin,
- tạo thẻ mới,
- cập nhật thẻ,
- xóa thẻ,
- di chuyển thẻ lên,
- di chuyển thẻ xuống.

### Quy tắc phân quyền

- Action public chỉ đọc dữ liệu.
- Các action tạo, sửa, xóa, sắp xếp bắt buộc kiểm tra session và role `ADMIN`.

### Revalidation

Sau các thao tác thay đổi dữ liệu cần `revalidatePath` cho:

- `/`
- `/quan-tri/trang-chu`

## Chuyển dữ liệu hiện có

Hiện trang chủ đang có 8 thẻ hard-code. Để tránh làm trống dữ liệu sau khi triển khai:

- migration tạo bảng mới sẽ chèn sẵn 8 bản ghi ban đầu tương ứng với các thẻ hiện có,
- các bản ghi được gán `thuTuHienThi` từ 1 đến 8 theo đúng thứ tự hiện tại.

Danh sách khởi tạo:

1. `KSDB - Cơ sở kinh doanh dược` -> `/bao-cao/ksdb/business`
2. `KSDB - Cơ sở khám chữa bệnh` -> `/bao-cao/ksdb/medical`
3. `TT25 - Dashboard` -> `/bao-cao/tt25/dashboard`
4. `TT25 - Nhân lực DLS` -> `/bao-cao/tt25/nhan-luc-dls`
5. `TT25 - Giá trị thuốc đã sử dụng` -> `/bao-cao/tt25/gia-tri-thuoc`
6. `TT25 - Tình hình sử dụng thuốc trong nước` -> `/bao-cao/tt25/thuoc-trong-nuoc`
7. `TT25 - Hệ thống cung ứng` -> `/bao-cao/tt25/he-thong-cung-ung`
8. `Báo cáo ADR` -> `https://adr-liart.vercel.app/`

Sau khi dữ liệu migration đã có mặt trong database:

- bỏ mảng hard-code khỏi trang chủ,
- chỉ dùng dữ liệu DB làm nguồn duy nhất.

## Trường hợp biên

- Không cho tạo bản ghi thiếu một trong 4 trường bắt buộc.
- Nếu chỉ còn 1 thẻ, thao tác lên/xuống không có ý nghĩa và có thể ẩn hoặc vô hiệu hóa.
- Khi xóa thẻ, implementation cần chuẩn hóa lại `thuTuHienThi` của danh sách còn lại thành dãy liên tiếp để giữ thứ tự ổn định.
- Nếu bảng chưa có dữ liệu, giao diện trang chủ và trang quản trị vẫn phải render an toàn.

## Kiểm thử chấp nhận

- Admin nhìn thấy mục `Quản trị Trang chủ` trong menu.
- User không phải admin không truy cập được `/quan-tri/trang-chu`.
- Admin thêm mới thẻ thành công.
- Admin sửa 4 trường của thẻ thành công.
- Admin xóa thẻ thành công sau xác nhận.
- Admin bấm `Lên` hoặc `Xuống` thì thứ tự ngoài trang chủ thay đổi đúng.
- Trang chủ lấy dữ liệu từ database thay vì mảng hard-code.
- Sau migration, 8 thẻ hiện có vẫn hiển thị đúng.

## Tiêu chí hoàn thành

- Có màn `Quản trị Trang chủ` hoạt động trong khu vực admin.
- Admin thêm, sửa, xóa, sắp xếp được các thẻ tại trang chủ.
- Mỗi thẻ quản trị được đúng 4 trường: `tiêu đề`, `mô tả`, `nhãn nhóm`, `link`.
- Trang chủ public hiển thị dữ liệu từ DB theo đúng thứ tự admin cấu hình.
- Không còn phụ thuộc vào dữ liệu hard-code cho danh sách thẻ trang chủ.
