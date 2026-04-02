import Link from "next/link";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
      <div className="text-center max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-6xl">
          Phòng Nghiệp vụ Dược
        </h1>
        <p className="mt-4 sm:mt-6 text-sm sm:text-lg leading-6 sm:leading-8 text-gray-600 px-2 sm:px-4">
          Hệ thống quản lý trực tuyến hỗ trợ các đơn vị y tế và doanh nghiệp dược
          thực hiện báo cáo, quản lý thông tin và tra cứu dữ liệu hiệu quả.
        </p>
        <div className="mt-6 sm:mt-10 flex items-center justify-center gap-x-6">
          <Link
            href="/bao-cao/ksdb"
            className="rounded-md bg-blue-600 px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
          >
            Báo cáo ngay
          </Link>
        </div>
      </div>

      <div className="mt-10 sm:mt-16 max-w-7xl mx-auto grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        <div className="rounded-lg bg-white p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">Quản lý Đơn vị</h3>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Cập nhật thông tin chi tiết và theo dõi trạng thái hoạt động của các cơ sở khám chữa bệnh và kinh doanh dược.
          </p>
        </div>
        <div className="rounded-lg bg-white p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">Báo cáo Trực tuyến</h3>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Gửi báo cáo thuốc kiểm soát đặc biệt và báo cáo TT25 nhanh chóng, chính xác.
          </p>
        </div>
        <div className="rounded-lg bg-white p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow md:col-span-2 lg:col-span-1">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">Thống kê & Giám sát</h3>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Công cụ hỗ trợ tổng hợp số liệu và giám sát hoạt động chuyên môn.
          </p>
        </div>
      </div>
    </div>
  );
}

