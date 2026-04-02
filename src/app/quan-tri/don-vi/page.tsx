import { prisma } from '@/lib/prisma';
import { deleteDonVi } from '@/lib/actions/don-vi';
import CreateDonViForm from '@/components/CreateDonViForm';
import EditDonViForm from '@/components/EditDonViForm';
import { Button } from '@/components/ui/button';
import { Trash2, Building2, Phone, User } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function QuanLyDonViPage() {
    const donVis = await prisma.donVi.findMany({
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="container mx-auto space-y-6">
            <h1 className="mb-6 text-2xl font-bold">Quản lý Đơn vị</h1>

            <CreateDonViForm />

            {/* Desktop/Tablet Table View */}
            <div className="hidden md:block overflow-x-auto rounded-lg bg-white shadow table-scroll">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Mã ĐV</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Tên Đơn vị</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Loại</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Người phụ trách</th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {donVis.map((dv: any) => (
                            <tr key={dv.id}>
                                <td className="whitespace-nowrap px-6 py-4">{dv.maDonVi}</td>
                                <td className="px-6 py-4">{dv.tenDonVi}</td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    {dv.loaiDonVi === 'CSKCB' ? 'Khám chữa bệnh' : dv.loaiDonVi === 'CSKDD' ? 'Kinh doanh dược' : dv.loaiDonVi}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-900">{dv.nguoiPhuTrach}</div>
                                    <div className="text-sm text-gray-500">{dv.dienThoai}</div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <EditDonViForm donVi={dv} />
                                        <form action={async () => {
                                            'use server';
                                            await deleteDonVi(dv.id);
                                        }}>
                                            <Button type="submit" variant="ghost" size="icon" className="text-red-600 hover:text-red-900">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {donVis.map((dv: any) => (
                    <div key={dv.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <Building2 className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                    <h3 className="font-semibold text-gray-900">{dv.tenDonVi}</h3>
                                </div>
                                <p className="text-sm text-gray-500">Mã: {dv.maDonVi}</p>
                            </div>
                        </div>

                        {/* Type */}
                        <div className="mb-3">
                            <span className="inline-block px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                                {dv.loaiDonVi === 'CSKCB' ? 'Khám chữa bệnh' : dv.loaiDonVi === 'CSKDD' ? 'Kinh doanh dược' : dv.loaiDonVi}
                            </span>
                        </div>

                        {/* Contact Info */}
                        <div className="mb-3 space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                                <User className="h-4 w-4 text-gray-500" />
                                <span className="text-gray-600">{dv.nguoiPhuTrach}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <span className="text-gray-600">{dv.dienThoai}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-gray-100 flex gap-2">
                            <EditDonViForm donVi={dv} />
                            <form action={async () => {
                                'use server';
                                await deleteDonVi(dv.id);
                            }} className="flex-1">
                                <Button type="submit" variant="outline" className="w-full text-red-600 hover:text-red-900 hover:bg-red-50">
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Xóa
                                </Button>
                            </form>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
