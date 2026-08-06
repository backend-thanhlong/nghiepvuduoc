import { BarChart3, Building2, CheckCircle2, Clock, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type {
    NhanLucDLSApprovalFilter,
    NhanLucDLSSummaryResult,
    NhanLucDLSSummaryRow,
    NhanLucDLSSummaryTotals,
} from '@/lib/actions/nhan-luc-dls-summary';

type SuccessfulSummary = Extract<NhanLucDLSSummaryResult, { success: true }>;

type NhanLucDLSSummaryProps = {
    summary: SuccessfulSummary;
};

const APPROVAL_OPTIONS: Array<{ value: NhanLucDLSApprovalFilter; label: string }> = [
    { value: 'APPROVED', label: 'Đã duyệt' },
    { value: 'PENDING', label: 'Chờ duyệt' },
    { value: 'ALL', label: 'Tất cả đã nộp' },
];

function formatNumber(value: number) {
    return new Intl.NumberFormat('vi-VN').format(value);
}

function getApprovalLabel(value: string) {
    if (value === 'APPROVED') return 'Đã duyệt';
    if (value === 'PENDING') return 'Chờ duyệt';
    if (value === 'REJECTED') return 'Đã từ chối';
    return value;
}

function getApprovalBadgeClass(value: string) {
    if (value === 'APPROVED') return 'border-green-500 bg-green-50 text-green-700';
    if (value === 'PENDING') return 'border-yellow-500 bg-yellow-50 text-yellow-700';
    if (value === 'REJECTED') return 'border-red-500 bg-red-50 text-red-700';
    return 'border-gray-300 bg-gray-50 text-gray-700';
}

function SummaryCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: string;
    description: string;
    icon: typeof Users;
}) {
    return (
        <Card className="rounded-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
                <Icon className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <p className="mt-1 text-xs text-gray-500">{description}</p>
            </CardContent>
        </Card>
    );
}

function SummaryFilters({ summary }: NhanLucDLSSummaryProps) {
    return (
        <form className="grid gap-4 md:grid-cols-[minmax(160px,220px)_minmax(200px,260px)_auto] md:items-end">
            <div>
                <label htmlFor="namBaoCao" className="block text-sm font-medium text-gray-700">
                    Năm báo cáo
                </label>
                <select
                    id="namBaoCao"
                    name="namBaoCao"
                    defaultValue={summary.selectedYear}
                    className="mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                    {summary.availableYears.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="trangThaiDuyet" className="block text-sm font-medium text-gray-700">
                    Trạng thái duyệt
                </label>
                <select
                    id="trangThaiDuyet"
                    name="trangThaiDuyet"
                    defaultValue={summary.selectedApproval}
                    className="mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                    {APPROVAL_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            <Button type="submit" className="h-10 w-full md:w-auto">
                Lọc tổng hợp
            </Button>
        </form>
    );
}

function SummaryCards({ totals }: { totals: NhanLucDLSSummaryTotals }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <SummaryCard
                title="Sau đại học"
                value={formatNumber(totals.sauDaiHoc)}
                description="Tổng nhân lực sau đại học"
                icon={GraduationCap}
            />
            <SummaryCard
                title="Đại học Dược"
                value={formatNumber(totals.daiHocDuoc)}
                description="Tổng nhân lực đại học Dược"
                icon={Users}
            />
            <SummaryCard
                title="Kiêm nhiệm DLS"
                value={formatNumber(totals.soLuongKiemNhiem)}
                description="Tổng nhân lực kiêm nhiệm"
                icon={Clock}
            />
            <SummaryCard
                title="Có chứng chỉ"
                value={formatNumber(totals.soLuongCoChungChi)}
                description="Tổng nhân lực có chứng chỉ DLS"
                icon={ShieldCheck}
            />
            <SummaryCard
                title="Đơn vị đã gửi"
                value={`${formatNumber(totals.unitsSubmitted)} / ${formatNumber(totals.totalUnits)}`}
                description="Số đơn vị có báo cáo trong bộ lọc"
                icon={Building2}
            />
        </div>
    );
}

function SummaryTable({
    rows,
    totals,
}: {
    rows: NhanLucDLSSummaryRow[];
    totals: NhanLucDLSSummaryTotals;
}) {
    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[1100px] text-sm">
                <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Đơn vị</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Năm</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Ngày báo cáo</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Sau ĐH</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">ĐH Dược</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Khác</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Kiêm nhiệm</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Có chứng chỉ</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Trạng thái</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    {rows.map((row) => (
                        <tr key={row.reportId} className="hover:bg-gray-50">
                            <td className="px-3 py-3 align-top">
                                <div className="font-medium text-gray-900">{row.tenDonVi}</div>
                                <div className="text-xs text-gray-500">{row.maDonVi}</div>
                            </td>
                            <td className="px-3 py-3 align-top text-gray-900">{row.namBaoCao}</td>
                            <td className="px-3 py-3 align-top text-gray-700">{row.ngayBaoCao}</td>
                            <td className="px-3 py-3 align-top text-right font-medium">{formatNumber(row.sauDaiHoc)}</td>
                            <td className="px-3 py-3 align-top text-right font-medium">{formatNumber(row.daiHocDuoc)}</td>
                            <td className="max-w-[280px] px-3 py-3 align-top text-gray-700 whitespace-normal">
                                {row.khac || '-'}
                            </td>
                            <td className="px-3 py-3 align-top text-right font-medium">{formatNumber(row.soLuongKiemNhiem)}</td>
                            <td className="px-3 py-3 align-top text-right font-medium">{formatNumber(row.soLuongCoChungChi)}</td>
                            <td className="px-3 py-3 align-top">
                                <Badge variant="outline" className={getApprovalBadgeClass(row.trangThaiDuyet)}>
                                    {getApprovalLabel(row.trangThaiDuyet)}
                                </Badge>
                            </td>
                        </tr>
                    ))}
                    {rows.length === 0 && (
                        <tr>
                            <td colSpan={9} className="px-3 py-10 text-center text-gray-500">
                                Không có dữ liệu tổng hợp theo bộ lọc đã chọn.
                            </td>
                        </tr>
                    )}
                </tbody>
                <tfoot className="border-t-2 border-gray-300 bg-gray-100">
                    <tr>
                        <td className="px-3 py-3 font-bold text-gray-900" colSpan={3}>
                            Tổng cộng
                        </td>
                        <td className="px-3 py-3 text-right font-bold text-gray-900">{formatNumber(totals.sauDaiHoc)}</td>
                        <td className="px-3 py-3 text-right font-bold text-gray-900">{formatNumber(totals.daiHocDuoc)}</td>
                        <td className="px-3 py-3 text-gray-500">-</td>
                        <td className="px-3 py-3 text-right font-bold text-gray-900">{formatNumber(totals.soLuongKiemNhiem)}</td>
                        <td className="px-3 py-3 text-right font-bold text-gray-900">{formatNumber(totals.soLuongCoChungChi)}</td>
                        <td className="px-3 py-3 text-gray-500">-</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}

export default function NhanLucDLSSummary({ summary }: NhanLucDLSSummaryProps) {
    return (
        <Card className="rounded-lg border-blue-200 bg-blue-50/40">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-700" />
                    <CardTitle>Tổng hợp số liệu nhân lực DLS</CardTitle>
                </div>
                <CardDescription>
                    Mỗi đơn vị chỉ tính báo cáo mới nhất trong năm và trạng thái đã chọn.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <SummaryFilters summary={summary} />
                <SummaryCards totals={summary.totals} />
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <CheckCircle2 className="h-4 w-4 text-blue-700" />
                    Bảng tổng hợp theo đơn vị
                </div>
                <SummaryTable rows={summary.rows} totals={summary.totals} />
            </CardContent>
        </Card>
    );
}
