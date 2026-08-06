import { prisma } from '@/lib/prisma';
import { deleteTaiKhoan, resetMatKhau } from '@/lib/actions/tai-khoan';
import CreateTaiKhoanForm from '@/components/CreateTaiKhoanForm';
import EditTenDangNhapForm from '@/components/EditTenDangNhapForm';

export const dynamic = 'force-dynamic';

export default async function QuanLyTaiKhoanPage() {
    const taiKhoans = await prisma.taiKhoan.findMany({
        include: { donVi: true },
        orderBy: { createdAt: 'desc' },
    });

    const donVis = await prisma.donVi.findMany({
        where: { taiKhoan: null },
        orderBy: { tenDonVi: 'asc' }
    });

    return (
        <div className="container mx-auto">
            <h1 className="mb-6 text-2xl font-bold">Quản lý Tài khoản</h1>

            <CreateTaiKhoanForm donVis={donVis} />

            <div className="overflow-x-auto rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Tên Đăng Nhập</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Đơn vị</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Vai trò</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Chức năng</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {taiKhoans.map((tk: any) => (
                            <tr key={tk.id}>
                                <td className="px-6 py-4 font-medium">{tk.tenDangNhap}</td>
                                <td className="px-6 py-4">
                                    {tk.donVi?.tenDonVi}
                                    <br />
                                    <span className="text-xs text-gray-500">{tk.donVi?.maDonVi}</span>
                                </td>
                                <td className="px-6 py-4">{tk.role}</td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <EditTenDangNhapForm taiKhoan={tk} />
                                        <span className="text-gray-300">|</span>
                                        <form action={async () => {
                                            'use server';
                                            await resetMatKhau(tk.id);
                                        }}>
                                            <button type="submit" className="text-yellow-600 hover:text-yellow-900" title="Reset về 123456">Reset Pass</button>
                                        </form>
                                        <span className="text-gray-300">|</span>
                                        <form action={async () => {
                                            'use server';
                                            await deleteTaiKhoan(tk.id);
                                        }}>
                                            <button type="submit" className="text-red-600 hover:text-red-900">Xóa</button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
