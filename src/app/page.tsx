import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getHomePageCards } from "@/lib/actions/trang-chu";

type HomePageCard = {
  id: string;
  tieuDe: string;
  moTa: string;
  nhanNhom: string;
  link: string;
};

export const dynamic = "force-dynamic";

function isExternalLink(link: string) {
  return /^https?:\/\//i.test(link);
}

export default async function Home() {
  const result = await getHomePageCards();
  const reportShortcuts: HomePageCard[] = result.success && result.data ? result.data : [];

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

      <section className="mt-10 sm:mt-16 max-w-7xl mx-auto">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Các báo cáo nhanh
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-6 text-gray-600">
            Chọn đúng biểu mẫu hoặc trang báo cáo cần truy cập để thao tác nhanh
            ngay từ trang chủ.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {reportShortcuts.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500 shadow-md ring-1 ring-gray-200 md:col-span-2 lg:col-span-3">
              Chưa có thẻ nào
            </div>
          ) : (
            reportShortcuts.map((report) => {
              const external = isExternalLink(report.link);
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
                      {report.nhanNhom}
                    </span>
                    {external ? (
                      <ExternalLink className="h-5 w-5 flex-shrink-0 text-blue-600" />
                    ) : (
                      <ArrowRight className="h-5 w-5 flex-shrink-0 text-blue-600" />
                    )}
                  </div>

                  <div className="mt-5">
                    <h3 className="text-lg font-semibold leading-7 text-gray-900">
                      {report.tieuDe}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {report.moTa}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center pt-6 text-sm font-semibold text-blue-700">
                    <span>{external ? "Mở hệ thống báo cáo" : "Truy cập báo cáo"}</span>
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </>
              );

              const className =
                "group flex h-full flex-col rounded-xl bg-white p-5 sm:p-6 shadow-md ring-1 ring-gray-200 transition-all hover:-translate-y-1 hover:shadow-xl hover:ring-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

              return external ? (
                <a
                  key={report.id}
                  href={report.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={className}
                >
                  {content}
                </a>
              ) : (
                <Link key={report.id} href={report.link} className={className}>
                  {content}
                </Link>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
