import { getLatestSoDoToChuc } from '@/lib/actions/so-do-to-chuc';
import Image from 'next/image';
import { formatVietnameseDate } from '@/lib/utils/date';

export default async function SoDoToChucPage() {
    const result = await getLatestSoDoToChuc();

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow-md rounded-lg p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">
                    Sơ đồ tổ chức
                </h1>

                {result.success && result.data ? (
                    <div suppressHydrationWarning>
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4" suppressHydrationWarning>
                            {result.data.tieuDe}
                        </h2>
                        <div className="mt-6 flex justify-center">
                            <div className="relative w-full max-w-5xl">
                                <img
                                    src={result.data.imageUrl}
                                    alt={result.data.tieuDe}
                                    className="w-full h-auto rounded-lg shadow-lg"
                                />
                            </div>
                        </div>
                        <div className="mt-6 text-sm text-gray-500 text-center" suppressHydrationWarning>
                            Cập nhật lần cuối: {formatVietnameseDate(result.data.updatedAt)}
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-12">
                        <p>Chưa có sơ đồ tổ chức. Vui lòng quay lại sau.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
