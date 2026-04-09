# Thiết kế: Thẻ tắt báo cáo tại Trang chủ (public)

## Mục tiêu

Thay thế hoàn toàn 3 ô giới thiệu hiện có trên trang chủ public bằng một khu vực thẻ tắt để người dùng có thể bấm trực tiếp vào tất cả báo cáo đang được hệ thống hỗ trợ.

## Phạm vi

- Chỉ cập nhật giao diện trang chủ tại `src/app/page.tsx`.
- Giữ nguyên phần hero và nút `Báo cáo ngay`.
- Thay 3 ô giới thiệu hiện tại bằng một section mới hiển thị toàn bộ thẻ tắt báo cáo.
- Không thay đổi route, quyền truy cập, logic xác thực, dữ liệu báo cáo hoặc menu điều hướng hiện có.

## Danh sách thẻ tắt

Trang chủ sẽ hiển thị 8 thẻ tắt:

1. `KSDB - Cơ sở kinh doanh dược` -> `/bao-cao/ksdb/business`
2. `KSDB - Cơ sở khám chữa bệnh` -> `/bao-cao/ksdb/medical`
3. `TT25 - Dashboard` -> `/bao-cao/tt25/dashboard`
4. `TT25 - Nhân lực DLS` -> `/bao-cao/tt25/nhan-luc-dls`
5. `TT25 - Giá trị thuốc đã sử dụng` -> `/bao-cao/tt25/gia-tri-thuoc`
6. `TT25 - Tình hình sử dụng thuốc trong nước` -> `/bao-cao/tt25/thuoc-trong-nuoc`
7. `TT25 - Hệ thống cung ứng` -> `/bao-cao/tt25/he-thong-cung-ung`
8. `Báo cáo ADR` -> `https://adr-liart.vercel.app/`

## Hành vi điều hướng

- Các thẻ nội bộ dùng `next/link` để điều hướng trong ứng dụng.
- Thẻ `Báo cáo ADR` dùng liên kết ngoài, mở tab mới với `target="_blank"` và `rel="noopener noreferrer"`.
- Các route đang yêu cầu xác thực vẫn giữ nguyên hành vi hiện tại. Nếu người dùng chưa đăng nhập, hệ thống tiếp tục chuyển hướng theo logic sẵn có của từng trang đích.

## Thiết kế giao diện

- Thêm tiêu đề section cố định là `Các báo cáo nhanh`.
- Mỗi thẻ gồm:
  - tên báo cáo,
  - mô tả ngắn 1 câu để người dùng nhận biết nhanh đích đến,
  - trạng thái tương tác rõ ràng khi hover.
- Giữ ngôn ngữ thiết kế hiện tại của trang chủ:
  - nền trắng,
  - bo góc,
  - shadow nhẹ,
  - màu nhấn xanh đang dùng ở homepage,
  - khoảng cách và typography đồng nhất với section hiện tại.
- Responsive:
  - mobile: 1 cột,
  - tablet: 2 cột,
  - desktop lớn: 3 cột.

## Nội dung mô tả thẻ

Mô tả nên ngắn, thực dụng, nhất quán về giọng điệu. Ví dụ:

- `KSDB - Cơ sở kinh doanh dược`: Tra cứu quy định và mở biểu mẫu báo cáo cho cơ sở kinh doanh dược.
- `KSDB - Cơ sở khám chữa bệnh`: Lập và theo dõi báo cáo thuốc kiểm soát đặc biệt của cơ sở khám chữa bệnh.
- `TT25 - Dashboard`: Xem tổng quan và phân tích dữ liệu báo cáo TT25.
- `TT25 - Nhân lực DLS`: Báo cáo tình hình nhân lực dược lâm sàng của đơn vị.
- `TT25 - Giá trị thuốc đã sử dụng`: Báo cáo số liệu giá trị thuốc đã sử dụng.
- `TT25 - Tình hình sử dụng thuốc trong nước`: Báo cáo tỷ lệ và giá trị sử dụng thuốc trong nước.
- `TT25 - Hệ thống cung ứng`: Báo cáo thông tin hệ thống cung ứng thuốc.
- `Báo cáo ADR`: Mở hệ thống báo cáo ADR ở trang ngoài.

## Kiến trúc thay đổi

- Khai báo một mảng cấu hình thẻ ngay trong `src/app/page.tsx` để render danh sách bằng `map`.
- Mỗi phần tử cấu hình chứa tối thiểu:
  - `title`,
  - `description`,
  - `href`,
  - `external` để nhận biết liên kết ngoài.
- Ưu tiên giữ thay đổi gọn trong một file vì phạm vi nhỏ và chỉ tác động homepage.

## Xử lý lỗi và trường hợp biên

- Không cần thêm xử lý lỗi riêng tại trang chủ vì thẻ chỉ là liên kết tĩnh.
- Với liên kết ngoài ADR, nếu trang ngoài không khả dụng thì đây là lỗi của đích đến, không xử lý thêm ở homepage.

## Kiểm thử

- Kiểm tra hiển thị đúng 8 thẻ tại trang chủ.
- Kiểm tra click từng thẻ nội bộ đi đúng route.
- Kiểm tra thẻ ADR mở tab mới.
- Kiểm tra bố cục ở mobile, tablet, desktop.
- Kiểm tra không làm ảnh hưởng phần hero và nút `Báo cáo ngay`.

## Tiêu chí hoàn thành

- Trang chủ không còn 3 ô giới thiệu cũ.
- Có section thẻ tắt hiển thị đầy đủ tất cả báo cáo hiện có.
- Các thẻ click được và điều hướng đúng.
- Giao diện nhất quán với homepage hiện tại và dùng tốt trên màn hình nhỏ lẫn lớn.
