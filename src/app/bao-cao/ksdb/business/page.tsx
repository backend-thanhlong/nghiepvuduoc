import { getBaoCaoQuiDinhByType } from '@/lib/actions/bao-cao-quy-dinh';
import { ExternalLink } from 'lucide-react';

export default async function BaoCaoKSDBBusinessPage() {
    const result = await getBaoCaoQuiDinhByType('KSDB_KINH_DOANH');
    const baoCao = result.success ? result.data : null;

    if (!baoCao) {
        return (
            <div className="container mx-auto">
                <h1 className="mb-6 text-2xl font-bold">
                    Báo cáo Thuốc Kiểm soát đặc biệt - Cơ sở kinh doanh Dược
                </h1>
                <div className="rounded-lg bg-yellow-50 p-6 shadow">
                    <p className="text-gray-700">
                        Thông tin báo cáo chưa được cập nhật. Vui lòng liên hệ với quản trị viên.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-4xl">
            <h1 className="mb-6 text-2xl font-bold">
                {baoCao.tieuDe}
            </h1>

            <div className="rounded-lg bg-white p-6 shadow-md">
                <div className="mb-6">
                    <h2 className="mb-3 text-lg font-semibold text-gray-800">
                        Thông tin quy định về báo cáo:
                    </h2>
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed" suppressHydrationWarning>
                        {baoCao.noiDung}
                    </div>
                </div>

                <div className="border-t pt-6">
                    <h3 className="mb-3 text-base font-semibold text-gray-800">
                        Biểu mẫu báo cáo:
                    </h3>
                    <a
                        href={baoCao.linkBaoCao}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-6 py-3 text-white font-medium transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        <span>Truy cập biểu mẫu báo cáo</span>
                        <ExternalLink className="h-5 w-5" />
                    </a>
                    <p className="mt-2 text-sm text-gray-500">
                        Link sẽ mở trong tab mới
                    </p>
                </div>
            </div>

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-800">
                    <strong>Lưu ý:</strong> Vui lòng điền đầy đủ thông tin vào biểu mẫu báo cáo theo đúng quy định.
                    Nếu có thắc mắc, vui lòng liên hệ với Phòng Nghiệp vụ Dược.
                </p>
            </div>
        </div>
    );
}
