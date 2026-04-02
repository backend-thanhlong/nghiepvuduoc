import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import CreateBaoCaoKSDBForm from '@/components/CreateBaoCaoKSDBForm';
import { formatVietnameseDate } from '@/lib/utils/date';

export default async function BaoCaoKSDBPage() {
    const session = await auth();

    const where = session?.user?.role === 'ADMIN' ? {} : { donViId: session?.user?.donViId };

    const baoCaos = await prisma.baoCaoKSDB.findMany({
        where,
        include: { donVi: true },
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="container mx-auto">
            <h1 className="mb-6 text-2xl font-bold">Báo cáo Thuốc Kiểm soát đặc biệt</h1>

            {session?.user?.role !== 'ADMIN' && (
                <CreateBaoCaoKSDBForm />
            )}

            <h2 className="mb-4 text-xl font-semibold">Danh sách báo cáo đã nộp</h2>
            <div className="overflow-x-auto rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Đơn vị</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Kỳ báo cáo</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Đối tượng</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Nội dung</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Ngày gửi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {baoCaos.map((bc: any) => (
                            <tr key={bc.id}>
                                <td className="px-6 py-4 font-medium">{bc.donVi?.tenDonVi}</td>
                                <td className="px-6 py-4">{bc.kyBaoCao}</td>
                                <td className="px-6 py-4">{bc.doiTuong}</td>
                                <td className="px-6 py-4 max-w-xs truncate">{(bc.noiDung as any)?.text}</td>
                                <td className="px-6 py-4 text-gray-500" suppressHydrationWarning>{formatVietnameseDate(bc.createdAt)}</td>
                            </tr>
                        ))}
                        {baoCaos.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Chưa có báo cáo nào.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
