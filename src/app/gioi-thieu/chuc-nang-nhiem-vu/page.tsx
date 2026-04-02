import { getLatestChucNangNhiemVu } from '@/lib/actions/chuc-nang-nhiem-vu';
import { formatVietnameseDate } from '@/lib/utils/date';

export default async function ChucNangNhiemVuPage() {
    const result = await getLatestChucNangNhiemVu();

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow-md rounded-lg p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">
                    Chức năng, nhiệm vụ
                </h1>

                {result.success && result.data ? (
                    <div suppressHydrationWarning>
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4" suppressHydrationWarning>
                            {result.data.tieuDe}
                        </h2>
                        <div className="prose max-w-none" suppressHydrationWarning>
                            <div
                                className="text-gray-700 whitespace-pre-wrap"
                                dangerouslySetInnerHTML={{ __html: result.data.noiDung }}
                                suppressHydrationWarning
                            />
                        </div>
                        <div className="mt-6 text-sm text-gray-500" suppressHydrationWarning>
                            Cập nhật lần cuối: {formatVietnameseDate(result.data.updatedAt)}
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-12">
                        <p>Chưa có nội dung. Vui lòng quay lại sau.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
