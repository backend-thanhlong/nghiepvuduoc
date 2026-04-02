import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import BaoCaoCoSoKCBForm from '@/components/BaoCaoCoSoKCBForm';
import AdminReportActions from '@/components/AdminReportActions';
import ExportExcelButton from '@/components/ExportExcelButton';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { FileText, Download, Building2, Calendar, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import SubmitReportButton from '@/components/SubmitReportButton';
import UserReportActions from '@/components/UserReportActions';

export const dynamic = 'force-dynamic';

export default async function BaoCaoCoSoKCBPage() {
    try {
        console.log('[BaoCaoCoSoKCBPage] Starting page render...');

        const session = await auth();
        console.log('[BaoCaoCoSoKCBPage] Session:', {
            userId: session?.user?.id,
            donViId: session?.user?.donViId,
            role: session?.user?.role
        });

        if (!session?.user?.donViId) {
            console.log('[BaoCaoCoSoKCBPage] No donViId, redirecting to login...');
            redirect('/dang-nhap');
        }

        // Get user's unit information
        console.log('[BaoCaoCoSoKCBPage] Fetching user unit information...');
        const userDonVi = await prisma.donVi.findUnique({
            where: { id: session.user.donViId },
        });
        console.log('[BaoCaoCoSoKCBPage] User unit:', userDonVi?.tenDonVi);

        // Get existing reports - Admin sees SUBMITTED reports, User sees all their own
        const where = session.user.role === 'ADMIN'
            ? { trangThai: 'SUBMITTED' }
            : { donViId: session.user.donViId };

        console.log('[BaoCaoCoSoKCBPage] Fetching reports with filter:', where);
        const reports = await prisma.baoCaoCoSoKCB.findMany({
            where,
            include: {
                donVi: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        console.log('[BaoCaoCoSoKCBPage] Found', reports.length, 'reports');

        // Get status counts for admin
        const statusCounts = session.user.role === 'ADMIN' ? {
            pending: reports.filter((r: typeof reports[0]) => r.trangThaiDuyet === 'PENDING').length,
            approved: reports.filter((r: typeof reports[0]) => r.trangThaiDuyet === 'APPROVED').length,
            rejected: reports.filter((r: typeof reports[0]) => r.trangThaiDuyet === 'REJECTED').length,
        } : null;

        return (
            <div className="container mx-auto py-8 space-y-8">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Báo cáo Thuốc KSDB - Cơ sở khám, chữa bệnh
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {session.user.role === 'ADMIN'
                                ? 'Quản lý và duyệt báo cáo từ các đơn vị'
                                : 'Tạo và quản lý báo cáo của đơn vị'}
                        </p>
                    </div>
                </div>

                {/* Admin Status Cards */}
                {session.user.role === 'ADMIN' && statusCounts && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Chờ duyệt</CardTitle>
                                <Clock className="h-4 w-4 text-yellow-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</div>
                                <p className="text-xs text-muted-foreground">Báo cáo cần xử lý</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Đã duyệt</CardTitle>
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">{statusCounts.approved}</div>
                                <p className="text-xs text-muted-foreground">Báo cáo đã chấp nhận</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Đã từ chối</CardTitle>
                                <XCircle className="h-4 w-4 text-red-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-red-600">{statusCounts.rejected}</div>
                                <p className="text-xs text-muted-foreground">Báo cáo bị từ chối</p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Admin Excel Export Section */}
                {session.user.role === 'ADMIN' && statusCounts && statusCounts.approved > 0 && (
                    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                        <CardHeader>
                            <CardTitle className="text-green-900">Xuất Dữ Liệu</CardTitle>
                            <CardDescription className="text-green-700">
                                Xuất tất cả báo cáo đã duyệt ra file Excel
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ExportExcelButton />
                        </CardContent>
                    </Card>
                )}

                {/* Create New Report Section (Users Only) */}
                {session.user.role !== 'ADMIN' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Tạo báo cáo mới</CardTitle>
                            <CardDescription>
                                Điền thông tin báo cáo thuốc tồn kho theo 3 bước
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <BaoCaoCoSoKCBForm
                                userRole={session.user.role}
                                donViTen={userDonVi?.tenDonVi}
                            />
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
                        <div className="hidden lg:block overflow-x-auto table-scroll">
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
                                            Tên cơ sở
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4" />
                                                Kỳ báo cáo
                                            </div>
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                            Trạng thái
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                            Ngày tạo
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-700">
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {reports.map((report: typeof reports[0]) => (
                                        <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-4">
                                                <div className="font-medium text-gray-900">{report.donVi?.tenDonVi}</div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="text-sm text-gray-900">{report.tenCoSo}</div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="text-sm text-gray-600 whitespace-nowrap" suppressHydrationWarning>
                                                    {format(new Date(report.tuNgay), 'dd/MM/yyyy')} - {format(new Date(report.denNgay), 'dd/MM/yyyy')}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-col gap-1">
                                                    {/* Status Badge */}
                                                    {report.trangThai === 'DRAFT' ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold w-fit bg-gray-100 text-gray-800">
                                                            <FileText className="h-3 w-3" />
                                                            Nháp (chưa nộp)
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold w-fit ${report.trangThaiDuyet === 'APPROVED'
                                                                ? 'bg-green-100 text-green-800'
                                                                : report.trangThaiDuyet === 'REJECTED'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                                }`}
                                                        >
                                                            {report.trangThaiDuyet === 'APPROVED' ? (
                                                                <>
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                    Đã duyệt
                                                                </>
                                                            ) : report.trangThaiDuyet === 'REJECTED' ? (
                                                                <>
                                                                    <XCircle className="h-3 w-3" />
                                                                    Đã từ chối
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Clock className="h-3 w-3" />
                                                                    Chờ duyệt
                                                                </>
                                                            )}
                                                        </span>
                                                    )}

                                                    {/* Rejection Reason */}
                                                    {report.lyDoTuChoi && (
                                                        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
                                                            <span className="font-semibold">Lý do:</span> {report.lyDoTuChoi}
                                                        </div>
                                                    )}

                                                    {/* Approval Date */}
                                                    {report.ngayDuyet && (
                                                        <div className="text-xs text-gray-500" suppressHydrationWarning>
                                                            {report.trangThaiDuyet === 'APPROVED' ? 'Duyệt' : 'Từ chối'}: {format(new Date(report.ngayDuyet), 'dd/MM/yyyy HH:mm')}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="text-sm text-gray-500" suppressHydrationWarning>
                                                    {format(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-col gap-2">
                                                    {/* PDF Download & Signature */}
                                                    <div className="flex flex-wrap gap-2">
                                                        {report.pdfUrl && (
                                                            <a
                                                                href={report.pdfUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-100 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-200 transition-colors"
                                                            >
                                                                <Download className="h-4 w-4" />
                                                                Tải PDF
                                                            </a>
                                                        )}
                                                        {report.signed && report.nguoiKy && (
                                                            <span className="inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-md">
                                                                <FileText className="h-4 w-4" />
                                                                {report.nguoiKy}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Submit Button for Draft Reports (User Only) */}
                                                    {session.user.role !== 'ADMIN' && report.trangThai === 'DRAFT' && (
                                                        <div className="border-t border-gray-100 pt-2 space-y-2">
                                                            <UserReportActions reportId={report.id} />
                                                            <SubmitReportButton reportId={report.id} />
                                                        </div>
                                                    )}

                                                    {/* Admin Actions */}
                                                    {session.user.role === 'ADMIN' && (
                                                        <div className="border-t border-gray-100 pt-2">
                                                            <AdminReportActions
                                                                reportId={report.id}
                                                                trangThaiDuyet={report.trangThaiDuyet}
                                                                isAdmin={true}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {reports.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-12 text-center">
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
                            {reports.map((report: typeof reports[0]) => (
                                <div key={report.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                                    {/* Card Header */}
                                    <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Building2 className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                                <h3 className="font-semibold text-gray-900 truncate">{report.donVi?.tenDonVi}</h3>
                                            </div>
                                            <p className="text-sm text-gray-600">{report.tenCoSo}</p>
                                        </div>
                                    </div>

                                    {/* Report Period */}
                                    <div className="mb-3">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Calendar className="h-4 w-4 text-gray-500" />
                                            <span className="text-gray-600" suppressHydrationWarning>
                                                {format(new Date(report.tuNgay), 'dd/MM/yyyy')} - {format(new Date(report.denNgay), 'dd/MM/yyyy')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div className="mb-3">
                                        {report.trangThai === 'DRAFT' ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold bg-gray-100 text-gray-800">
                                                <FileText className="h-4 w-4" />
                                                Nháp (chưa nộp)
                                            </span>
                                        ) : (
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${report.trangThaiDuyet === 'APPROVED'
                                                    ? 'bg-green-100 text-green-800'
                                                    : report.trangThaiDuyet === 'REJECTED'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                    }`}
                                            >
                                                {report.trangThaiDuyet === 'APPROVED' ? (
                                                    <>
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        Đã duyệt
                                                    </>
                                                ) : report.trangThaiDuyet === 'REJECTED' ? (
                                                    <>
                                                        <XCircle className="h-4 w-4" />
                                                        Đã từ chối
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock className="h-4 w-4" />
                                                        Chờ duyệt
                                                    </>
                                                )}
                                            </span>
                                        )}

                                        {/* Rejection Reason */}
                                        {report.lyDoTuChoi && (
                                            <div className="mt-2 text-sm text-red-600 bg-red-50 p-3 rounded">
                                                <span className="font-semibold">Lý do từ chối:</span> {report.lyDoTuChoi}
                                            </div>
                                        )}

                                        {/* Approval Date */}
                                        {report.ngayDuyet && (
                                            <div className="mt-1 text-xs text-gray-500" suppressHydrationWarning>
                                                {report.trangThaiDuyet === 'APPROVED' ? 'Duyệt' : 'Từ chối'}: {format(new Date(report.ngayDuyet), 'dd/MM/yyyy HH:mm')}
                                            </div>
                                        )}
                                    </div>

                                    {/* Creation Date */}
                                    <div className="mb-3 text-xs text-gray-500">
                                        Ngày tạo: {format(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                                    </div>

                                    {/* PDF & Signature */}
                                    {(report.pdfUrl || (report.signed && report.nguoiKy)) && (
                                        <div className="mb-3 flex flex-wrap gap-2">
                                            {report.pdfUrl && (
                                                <a
                                                    href={report.pdfUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200 transition-colors touch-target"
                                                >
                                                    <Download className="h-4 w-4" />
                                                    Tải PDF
                                                </a>
                                            )}
                                            {report.signed && report.nguoiKy && (
                                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-md">
                                                    <FileText className="h-4 w-4" />
                                                    {report.nguoiKy}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="pt-3 border-t border-gray-100 space-y-2">
                                        {session.user.role !== 'ADMIN' && report.trangThai === 'DRAFT' && (
                                            <>
                                                <UserReportActions reportId={report.id} />
                                                <SubmitReportButton reportId={report.id} />
                                            </>
                                        )}

                                        {session.user.role === 'ADMIN' && (
                                            <AdminReportActions
                                                reportId={report.id}
                                                trangThaiDuyet={report.trangThaiDuyet}
                                                isAdmin={true}
                                            />
                                        )}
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
    } catch (error) {
        console.error('[BaoCaoCoSoKCBPage] Error rendering page:', error);

        return (
            <div className="container mx-auto py-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-red-800 mb-2">Lỗi khi tải trang</h2>
                    <p className="text-red-700 mb-4">
                        Đã xảy ra lỗi khi tải trang báo cáo. Vui lòng thử lại sau.
                    </p>
                    <details className="text-sm text-red-600">
                        <summary className="cursor-pointer font-medium">Chi tiết lỗi (cho developer)</summary>
                        <pre className="mt-2 p-2 bg-red-100 rounded overflow-auto">
                            {error instanceof Error ? error.message : String(error)}
                        </pre>
                    </details>
                </div>
            </div>
        );
    }
}
