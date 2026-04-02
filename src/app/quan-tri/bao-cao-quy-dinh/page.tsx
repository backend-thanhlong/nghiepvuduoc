import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getAllBaoCaoQuiDinh, deleteBaoCaoQuiDinh } from '@/lib/actions/bao-cao-quy-dinh';
import CreateBaoCaoQuiDinhForm from '@/components/CreateBaoCaoQuiDinhForm';
import EditBaoCaoQuiDinhDialog from '@/components/EditBaoCaoQuiDinhDialog';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { formatVietnameseDate } from '@/lib/utils/date';

export const dynamic = 'force-dynamic';

const reportTypeLabels: Record<string, string> = {
    'KSDB_KINH_DOANH': 'Thuốc KSDB - Cơ sở kinh doanh dược',
    'KSDB_KHAM_BENH': 'Thuốc KSDB - Cơ sở khám, chữa bệnh',
    'TT25': 'Báo cáo TT25',
};

async function DeleteButton({ id }: { id: string }) {
    async function handleDelete() {
        'use server';
        await deleteBaoCaoQuiDinh(id);
    }

    return (
        <form action={handleDelete}>
            <Button variant="ghost" size="icon" type="submit">
                <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
        </form>
    );
}

export default async function BaoCaoQuiDinhPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== 'ADMIN') {
        redirect('/');
    }

    const result = await getAllBaoCaoQuiDinh();
    const baoCaos = result.success ? result.data : [];

    return (
        <div className="container mx-auto">
            <h1 className="mb-6 text-2xl font-bold">Quản lý Báo cáo Quy định</h1>

            <div className="mb-8">
                <CreateBaoCaoQuiDinhForm />
            </div>

            <h2 className="mb-4 text-xl font-semibold">Danh sách báo cáo quy định</h2>
            <div className="overflow-x-auto rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Loại báo cáo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Tiêu đề
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Link báo cáo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Ngày tạo
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                                Thao tác
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {baoCaos && baoCaos.length > 0 ? (
                            baoCaos.map((bc: any) => (
                                <tr key={bc.id}>
                                    <td className="px-6 py-4 font-medium">
                                        {reportTypeLabels[bc.loaiBaoCao] || bc.loaiBaoCao}
                                    </td>
                                    <td className="px-6 py-4">{bc.tieuDe}</td>
                                    <td className="px-6 py-4 max-w-xs truncate">
                                        <a
                                            href={bc.linkBaoCao}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            {bc.linkBaoCao}
                                        </a>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500" suppressHydrationWarning>
                                        {formatVietnameseDate(bc.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <EditBaoCaoQuiDinhDialog baoCao={bc} />
                                            <DeleteButton id={bc.id} />
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                    Chưa có báo cáo quy định nào.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
