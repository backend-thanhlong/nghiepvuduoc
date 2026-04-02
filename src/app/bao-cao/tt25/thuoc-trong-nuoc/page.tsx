import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Building2, Calendar, Paperclip } from 'lucide-react';
import BaoCaoThuocTrongNuocForm from '@/components/BaoCaoThuocTrongNuocForm';
import { formatVietnameseDate } from '@/lib/utils/date';
import UserReportActionsThuocTrongNuoc from '@/components/UserReportActionsThuocTrongNuoc';
import AdminReportActionsThuocTrongNuoc from '@/components/AdminReportActionsThuocTrongNuoc';

export const dynamic = 'force-dynamic';

function formatCurrency(value: bigint): string {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value));
}

function formatPercentage(value: number): string {
    return `${value.toFixed(2)}%`;
}

export default async function BaoCaoThuocTrongNuocPage() {
    const session = await auth();

    if (!session?.user?.donViId) {
        redirect('/dang-nhap');
    }

    // Get user's unit information
    const userDonVi = await prisma.donVi.findUnique({
        where: { id: session.user.donViId },
    });

    // Get existing reports - Admin sees only SUBMITTED, User sees own reports
    const where = session.user.role === 'ADMIN'
        ? { trangThai: 'SUBMITTED' }
        : { donViId: session.user.donViId };

    const reports = await prisma.baoCaoThuocTrongNuoc.findMany({
        where,
        include: {
            donVi: true,
        },
        orderBy: { createdAt: 'desc' },
    });

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Báo cáo Tình hình sử dụng thuốc trong nước
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {session.user.role === 'ADMIN'
                            ? 'Xem báo cáo tình hình sử dụng thuốc sản xuất trong nước'
                            : 'Báo cáo tình hình sử dụng thuốc sản xuất trong nước của đơn vị'}
                    </p>
                </div>
            </div>

            {/* Create New Report Section (Users Only) */}
            {session.user.role !== 'ADMIN' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Tạo báo cáo mới</CardTitle>
                        <CardDescription>
                            Điền thông tin báo cáo tình hình sử dụng thuốc trong nước
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <BaoCaoThuocTrongNuocForm donViTen={userDonVi?.tenDonVi} />
                    </CardContent>
                </Card>
            )}

            {/* Reports List */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        {session.user.role === 'ADMIN' ? 'Danh sách báo cáo đã nộp' : 'Báo cáo của bạn'}
                    </CardTitle>
                    <CardDescription>
                        {reports.length} báo cáo
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Desktop/Tablet Table View */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4" />
                                            Đơn vị
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Kỳ BC
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Từ - Đến
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        SL Trúng thầu
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        SL Trong nước
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Tỷ lệ SL (%)
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Giá trị tổng
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        GT Trong nước
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Tỷ lệ GT (%)
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Tệp đính kèm
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Trạng thái
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {reports.map((report) => (
                                    <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-gray-900">{report.donVi?.tenDonVi}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">
                                                {report.kyBaoCao === 'KY_1' ? 'Kỳ 1 (6T)' : 'Kỳ 2 (1N)'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-600" suppressHydrationWarning>
                                                {new Date(report.tuNgay).toLocaleDateString('vi-VN')} - {new Date(report.denNgay).toLocaleDateString('vi-VN')}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.soLuongThuocTrungThau}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.soLuongThuocTrongNuocTrungThau}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm font-semibold text-blue-600">
                                                {formatPercentage(report.tyLeMathangThuocTrongNuoc)}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{formatCurrency(report.tongSoTienThuoc)}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{formatCurrency(report.tongSoTienThuocTrongNuoc)}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm font-semibold text-green-600">
                                                {formatPercentage(report.tyLeGiaTriThuocTrongNuoc)}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            {report.tenTepDinhKem ? (
                                                <div className="flex items-center gap-2">
                                                    <Paperclip className="h-4 w-4 text-blue-600" />
                                                    <span className="text-sm text-blue-600 hover:underline cursor-pointer" title={report.tenTepDinhKem}>
                                                        PDF
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex flex-col gap-1">
                                                {report.trangThai === 'DRAFT' && (
                                                    <Badge variant="secondary" className="w-fit">
                                                        Nháp
                                                    </Badge>
                                                )}
                                                {report.trangThai === 'SUBMITTED' && (
                                                    <Badge
                                                        variant={report.trangThaiDuyet === 'PENDING' ? 'default' :
                                                            report.trangThaiDuyet === 'APPROVED' ? 'outline' : 'destructive'}
                                                        className={report.trangThaiDuyet === 'PENDING' ? 'bg-yellow-500' :
                                                            report.trangThaiDuyet === 'APPROVED' ? 'bg-green-500 text-white border-green-500' : ''}
                                                    >
                                                        {report.trangThaiDuyet === 'PENDING' && 'Chờ duyệt'}
                                                        {report.trangThaiDuyet === 'APPROVED' && 'Đã duyệt'}
                                                        {report.trangThaiDuyet === 'REJECTED' && 'Đã từ chối'}
                                                    </Badge>
                                                )}
                                                {report.trangThaiDuyet === 'REJECTED' && report.lyDoTuChoi && (
                                                    <span className="text-xs text-red-600">{report.lyDoTuChoi}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            {session.user.role === 'ADMIN' ? (
                                                <AdminReportActionsThuocTrongNuoc
                                                    reportId={report.id}
                                                    trangThaiDuyet={report.trangThaiDuyet}
                                                    isAdmin={true}
                                                />
                                            ) : (
                                                <UserReportActionsThuocTrongNuoc
                                                    reportId={report.id}
                                                    trangThai={report.trangThai}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {reports.length === 0 && (
                                    <tr>
                                        <td colSpan={12} className="px-4 py-12 text-center">
                                            <div className="flex flex-col items-center gap-2 text-gray-500">
                                                <FileText className="h-12 w-12 text-gray-300" />
                                                <p className="text-sm font-medium">Chưa có báo cáo nào</p>
                                                <p className="text-xs">
                                                    {session.user.role === 'ADMIN'
                                                        ? 'Các đơn vị chưa nộp báo cáo'
                                                        : 'Bắt đầu tạo báo cáo mới ở trên'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="lg:hidden space-y-4">
                        {reports.map((report) => (
                            <div key={report.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                {/* Card Header */}
                                <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Building2 className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                            <h3 className="font-semibold text-gray-900">{report.donVi?.tenDonVi}</h3>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            {report.kyBaoCao === 'KY_1' ? 'Kỳ 1 (6 tháng)' : 'Kỳ 2 (1 năm)'}
                                        </p>
                                    </div>
                                </div>

                                {/* Report Details */}
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Thời gian:</span>
                                        <span className="font-medium" suppressHydrationWarning>
                                            {new Date(report.tuNgay).toLocaleDateString('vi-VN')} - {new Date(report.denNgay).toLocaleDateString('vi-VN')}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">SL Trúng thầu:</span>
                                            <span className="font-medium">{report.soLuongThuocTrungThau}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">SL Trong nước:</span>
                                            <span className="font-medium">{report.soLuongThuocTrongNuocTrungThau}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Tỷ lệ SL:</span>
                                            <span className="font-semibold text-blue-600">
                                                {formatPercentage(report.tyLeMathangThuocTrongNuoc)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Gtrị tổng:</span>
                                            <span className="font-medium">{formatCurrency(report.tongSoTienThuoc)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Gtrị trong nước:</span>
                                            <span className="font-medium">{formatCurrency(report.tongSoTienThuocTrongNuoc)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Tỷ lệ giá trị:</span>
                                            <span className="font-semibold text-green-600">
                                                {formatPercentage(report.tyLeGiaTriThuocTrongNuoc)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t mt-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex flex-col gap-1">
                                                {report.trangThai === 'DRAFT' && (
                                                    <Badge variant="secondary" className="w-fit">
                                                        Nháp
                                                    </Badge>
                                                )}
                                                {report.trangThai === 'SUBMITTED' && (
                                                    <Badge
                                                        variant={report.trangThaiDuyet === 'PENDING' ? 'default' :
                                                            report.trangThaiDuyet === 'APPROVED' ? 'outline' : 'destructive'}
                                                        className={report.trangThaiDuyet === 'PENDING' ? 'bg-yellow-500' :
                                                            report.trangThaiDuyet === 'APPROVED' ? 'bg-green-500 text-white border-green-500' : ''}
                                                    >
                                                        {report.trangThaiDuyet === 'PENDING' && 'Chờ duyệt'}
                                                        {report.trangThaiDuyet === 'APPROVED' && 'Đã duyệt'}
                                                        {report.trangThaiDuyet === 'REJECTED' && 'Đã từ chối'}
                                                    </Badge>
                                                )}
                                                {report.trangThaiDuyet === 'REJECTED' && report.lyDoTuChoi && (
                                                    <span className="text-xs text-red-600">{report.lyDoTuChoi}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-2">
                                            {session.user.role === 'ADMIN' ? (
                                                <AdminReportActionsThuocTrongNuoc
                                                    reportId={report.id}
                                                    trangThaiDuyet={report.trangThaiDuyet}
                                                    isAdmin={true}
                                                />
                                            ) : (
                                                <UserReportActionsThuocTrongNuoc
                                                    reportId={report.id}
                                                    trangThai={report.trangThai}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty State for Mobile */}
                        {reports.length === 0 && (
                            <div className="flex flex-col items-center gap-3 py-12">
                                <FileText className="h-16 w-16 text-gray-300" />
                                <p className="text-base font-medium text-gray-500">Chưa có báo cáo nào</p>
                                <p className="text-sm text-gray-400">
                                    {session.user.role === 'ADMIN'
                                        ? 'Các đơn vị chưa nộp báo cáo'
                                        : 'Bắt đầu tạo báo cáo mới ở trên'}
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
