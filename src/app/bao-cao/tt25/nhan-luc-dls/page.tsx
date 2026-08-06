import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Building2, Calendar } from 'lucide-react';
import BaoCaoNhanLucDLSForm from '@/components/BaoCaoNhanLucDLSForm';
import { formatVietnameseDate } from '@/lib/utils/date';
import UserReportActionsNhanLucDLS from '@/components/UserReportActionsNhanLucDLS';
import AdminReportActionsNhanLucDLS from '@/components/AdminReportActionsNhanLucDLS';
import NhanLucDLSSummary from '@/components/NhanLucDLSSummary';
import { getNhanLucDLSSummary } from '@/lib/actions/nhan-luc-dls-summary';

export const dynamic = 'force-dynamic';

type BaoCaoNhanLucDLSPageProps = {
    searchParams?: Promise<{
        namBaoCao?: string;
        trangThaiDuyet?: string;
    }>;
};

export default async function BaoCaoNhanLucDLSPage({ searchParams }: BaoCaoNhanLucDLSPageProps) {
    const session = await auth();
    const resolvedSearchParams = await searchParams;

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

    const reports = await prisma.baoCaoNhanLucDLS.findMany({
        where,
        include: {
            donVi: true,
        },
        orderBy: { createdAt: 'desc' },
    });
    const summaryResult = session.user.role === 'ADMIN'
        ? await getNhanLucDLSSummary({
            namBaoCao: resolvedSearchParams?.namBaoCao,
            trangThaiDuyet: resolvedSearchParams?.trangThaiDuyet,
        })
        : null;

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Báo cáo Tình hình nhân lực DLS
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {session.user.role === 'ADMIN'
                            ? 'Xem báo cáo tình hình nhân lực dược lâm sàng'
                            : 'Báo cáo tình hình nhân lực dược lâm sàng của đơn vị'}
                    </p>
                </div>
            </div>

            {/* Create New Report Section (Users Only) */}
            {session.user.role !== 'ADMIN' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Tạo báo cáo mới</CardTitle>
                        <CardDescription>
                            Điền thông tin báo cáo nhân lực dược lâm sàng
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <BaoCaoNhanLucDLSForm donViTen={userDonVi?.tenDonVi} />
                    </CardContent>
                </Card>
            )}

            {session.user.role === 'ADMIN' && summaryResult && (
                summaryResult.success ? (
                    <NhanLucDLSSummary summary={summaryResult} />
                ) : (
                    <Card className="border-red-200 bg-red-50">
                        <CardHeader>
                            <CardTitle className="text-red-800">Không thể tải tổng hợp</CardTitle>
                            <CardDescription className="text-red-700">
                                {summaryResult.message}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                )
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
                                        Năm báo cáo
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Ngày báo cáo
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Sau ĐH
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        ĐH Dược
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Khác
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Kiêm nhiệm
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Có CC
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                        Ngày tạo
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
                                            <div className="text-sm text-gray-900">{report.namBaoCao}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-600" suppressHydrationWarning>
                                                {new Date(report.ngayBaoCao).toLocaleDateString('vi-VN')}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.sauDaiHoc}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.daiHocDuoc}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.khac || '-'}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.soLuongKiemNhiem}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-900">{report.soLuongCoChungChi}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="text-sm text-gray-500" suppressHydrationWarning>
                                                {formatVietnameseDate(report.createdAt)}
                                            </div>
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
                                                <AdminReportActionsNhanLucDLS
                                                    reportId={report.id}
                                                    trangThaiDuyet={report.trangThaiDuyet}
                                                    isAdmin={true}
                                                />
                                            ) : (
                                                <UserReportActionsNhanLucDLS
                                                    reportId={report.id}
                                                    trangThai={report.trangThai}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {reports.length === 0 && (
                                    <tr>
                                        <td colSpan={11} className="px-4 py-12 text-center">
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
                                        <p className="text-sm text-gray-600">Năm {report.namBaoCao}</p>
                                    </div>
                                </div>

                                {/* Report Details */}
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Ngày báo cáo:</span>
                                        <span className="font-medium" suppressHydrationWarning>
                                            {new Date(report.ngayBaoCao).toLocaleDateString('vi-VN')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Sau đại học:</span>
                                        <span className="font-medium">{report.sauDaiHoc}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Đại học Dược:</span>
                                        <span className="font-medium">{report.daiHocDuoc}</span>
                                    </div>
                                    {report.khac && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Khác:</span>
                                            <span className="font-medium">{report.khac}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Kiêm nhiệm:</span>
                                        <span className="font-medium">{report.soLuongKiemNhiem}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Có chứng chỉ:</span>
                                        <span className="font-medium">{report.soLuongCoChungChi}</span>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-500 pt-2 border-t">
                                        <span>Ngày tạo:</span>
                                        <span suppressHydrationWarning>{formatVietnameseDate(report.createdAt)}</span>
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
                                                <AdminReportActionsNhanLucDLS
                                                    reportId={report.id}
                                                    trangThaiDuyet={report.trangThaiDuyet}
                                                    isAdmin={true}
                                                />
                                            ) : (
                                                <UserReportActionsNhanLucDLS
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
