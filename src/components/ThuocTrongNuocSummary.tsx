import { Fragment } from 'react';
import { BarChart3, Building2, CheckCircle2, Coins, Hash, Percent } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type {
    ThuocTrongNuocApprovalFilter,
    ThuocTrongNuocPeriodFilter,
    ThuocTrongNuocSummaryResult,
    ThuocTrongNuocSummaryRow,
    ThuocTrongNuocSummaryTotals,
} from '@/lib/actions/thuoc-trong-nuoc-summary';

type SuccessfulSummary = Extract<ThuocTrongNuocSummaryResult, { success: true }>;

type ThuocTrongNuocSummaryProps = {
    summary: SuccessfulSummary;
};

const APPROVAL_OPTIONS: Array<{ value: ThuocTrongNuocApprovalFilter; label: string }> = [
    { value: 'APPROVED', label: 'Đã duyệt' },
    { value: 'PENDING', label: 'Chờ duyệt' },
    { value: 'ALL', label: 'Tất cả đã nộp' },
];

const PERIOD_OPTIONS: Array<{ value: ThuocTrongNuocPeriodFilter; label: string }> = [
    { value: 'ALL', label: 'Tất cả kỳ' },
    { value: 'KY_1', label: 'Kỳ 1 (6 tháng)' },
    { value: 'KY_2', label: 'Kỳ 2 (1 năm)' },
];

function formatCurrency(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatCompactCurrency(value: number) {
    if (value >= 1000000000) {
        return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value / 1000000000)} tỷ`;
    }
    if (value >= 1000000) {
        return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value / 1000000)} triệu`;
    }
    return formatCurrency(value);
}

function formatNumber(value: number) {
    return new Intl.NumberFormat('vi-VN').format(value);
}

function formatPercentage(value: number) {
    return `${new Intl.NumberFormat('vi-VN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)}%`;
}

function getPeriodLabel(value: string) {
    if (value === 'KY_1') return 'Kỳ 1';
    if (value === 'KY_2') return 'Kỳ 2';
    return value;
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
    icon: typeof Hash;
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

function SummaryFilters({ summary }: ThuocTrongNuocSummaryProps) {
    return (
        <form className="grid gap-4 md:grid-cols-[minmax(150px,200px)_minmax(180px,240px)_minmax(200px,260px)_auto] md:items-end">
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
                <label htmlFor="kyBaoCao" className="block text-sm font-medium text-gray-700">
                    Kỳ báo cáo
                </label>
                <select
                    id="kyBaoCao"
                    name="kyBaoCao"
                    defaultValue={summary.selectedPeriod}
                    className="mt-1 h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                    {PERIOD_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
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

function SummaryCards({ totals }: { totals: ThuocTrongNuocSummaryTotals }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
                title="Tổng mặt hàng trúng thầu"
                value={formatNumber(totals.soLuongThuocTrungThau)}
                description="Tổng số mặt hàng trúng thầu"
                icon={Hash}
            />
            <SummaryCard
                title="Mặt hàng trong nước"
                value={formatNumber(totals.soLuongThuocTrongNuocTrungThau)}
                description="Tổng mặt hàng thuốc trong nước"
                icon={Hash}
            />
            <SummaryCard
                title="Tỷ lệ mặt hàng"
                value={formatPercentage(totals.tyLeMathangThuocTrongNuoc)}
                description="Tỷ lệ mặt hàng thuốc trong nước"
                icon={Percent}
            />
            <SummaryCard
                title="Tổng giá trị thuốc"
                value={formatCompactCurrency(totals.tongSoTienThuoc)}
                description="Tổng giá trị thuốc theo bộ lọc"
                icon={Coins}
            />
            <SummaryCard
                title="Giá trị trong nước"
                value={formatCompactCurrency(totals.tongSoTienThuocTrongNuoc)}
                description="Tổng giá trị thuốc trong nước"
                icon={Coins}
            />
            <SummaryCard
                title="Tỷ lệ giá trị"
                value={formatPercentage(totals.tyLeGiaTriThuocTrongNuoc)}
                description="Tỷ lệ giá trị thuốc trong nước"
                icon={Percent}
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

function NumberCell({ value, strong = false }: { value: number; strong?: boolean }) {
    return (
        <td className={`px-3 py-3 text-right align-top ${strong ? 'font-bold text-gray-900' : 'font-medium text-gray-900'}`}>
            {formatNumber(value)}
        </td>
    );
}

function MoneyCell({ value, strong = false }: { value: number; strong?: boolean }) {
    return (
        <td className={`px-3 py-3 text-right align-top ${strong ? 'font-bold text-gray-900' : 'font-medium text-gray-900'}`}>
            {formatCurrency(value)}
        </td>
    );
}

function PercentageCell({ value, strong = false }: { value: number; strong?: boolean }) {
    return (
        <td className={`px-3 py-3 text-right align-top ${strong ? 'font-bold text-gray-900' : 'font-semibold text-green-700'}`}>
            {formatPercentage(value)}
        </td>
    );
}

function SummaryTable({
    rows,
    totals,
}: {
    rows: ThuocTrongNuocSummaryRow[];
    totals: ThuocTrongNuocSummaryTotals;
}) {
    const groupedRows = rows.reduce<Array<{ loaiDonVi: string; rows: ThuocTrongNuocSummaryRow[] }>>((groups, row) => {
        const lastGroup = groups[groups.length - 1];

        if (lastGroup?.loaiDonVi === row.loaiDonVi) {
            lastGroup.rows.push(row);
        } else {
            groups.push({
                loaiDonVi: row.loaiDonVi || 'Chưa phân loại',
                rows: [row],
            });
        }

        return groups;
    }, []);
    const rowNumbers = new Map(rows.map((row, index) => [row.reportId, index + 1]));

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[1450px] text-sm">
                <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                        <th className="px-3 py-3 text-center font-semibold text-gray-700">STT</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Đơn vị</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Kỳ</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Thời gian</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">SL trúng thầu</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">SL trong nước</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tỷ lệ SL</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tổng giá trị</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Giá trị trong nước</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tỷ lệ giá trị</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Trạng thái</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    {groupedRows.map((group) => (
                        <Fragment key={group.loaiDonVi}>
                            <tr className="bg-blue-50">
                                <td colSpan={11} className="px-3 py-2 font-semibold text-blue-900">
                                    {group.loaiDonVi}
                                    <span className="ml-2 text-xs font-medium text-blue-700">
                                        ({formatNumber(group.rows.length)} đơn vị)
                                    </span>
                                </td>
                            </tr>
                            {group.rows.map((row) => (
                                <tr key={row.reportId} className="hover:bg-gray-50">
                                    <td className="px-3 py-3 text-center align-top font-medium text-gray-700">
                                        {rowNumbers.get(row.reportId)}
                                    </td>
                                    <td className="px-3 py-3 align-top">
                                        <div className="font-medium text-gray-900">{row.tenDonVi}</div>
                                        <div className="text-xs text-gray-500">{row.maDonVi}</div>
                                    </td>
                                    <td className="px-3 py-3 align-top text-gray-900">{getPeriodLabel(row.kyBaoCao)}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">
                                        {row.tuNgay} - {row.denNgay}
                                    </td>
                                    <NumberCell value={row.soLuongThuocTrungThau} />
                                    <NumberCell value={row.soLuongThuocTrongNuocTrungThau} />
                                    <PercentageCell value={row.tyLeMathangThuocTrongNuoc} />
                                    <MoneyCell value={row.tongSoTienThuoc} />
                                    <MoneyCell value={row.tongSoTienThuocTrongNuoc} />
                                    <PercentageCell value={row.tyLeGiaTriThuocTrongNuoc} />
                                    <td className="px-3 py-3 align-top">
                                        <Badge variant="outline" className={getApprovalBadgeClass(row.trangThaiDuyet)}>
                                            {getApprovalLabel(row.trangThaiDuyet)}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </Fragment>
                    ))}
                    {rows.length === 0 && (
                        <tr>
                            <td colSpan={11} className="px-3 py-10 text-center text-gray-500">
                                Không có dữ liệu tổng hợp theo bộ lọc đã chọn.
                            </td>
                        </tr>
                    )}
                </tbody>
                <tfoot className="border-t-2 border-gray-300 bg-gray-100">
                    <tr>
                        <td className="px-3 py-3 font-bold text-gray-900" colSpan={4}>
                            Tổng cộng
                        </td>
                        <NumberCell value={totals.soLuongThuocTrungThau} strong />
                        <NumberCell value={totals.soLuongThuocTrongNuocTrungThau} strong />
                        <PercentageCell value={totals.tyLeMathangThuocTrongNuoc} strong />
                        <MoneyCell value={totals.tongSoTienThuoc} strong />
                        <MoneyCell value={totals.tongSoTienThuocTrongNuoc} strong />
                        <PercentageCell value={totals.tyLeGiaTriThuocTrongNuoc} strong />
                        <td className="px-3 py-3 text-gray-500">-</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}

export default function ThuocTrongNuocSummary({ summary }: ThuocTrongNuocSummaryProps) {
    return (
        <Card className="rounded-lg border-blue-200 bg-blue-50/40">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-700" />
                    <CardTitle>Tổng hợp số liệu thuốc trong nước</CardTitle>
                </div>
                <CardDescription>
                    Mỗi đơn vị chỉ tính báo cáo mới nhất theo năm, kỳ và trạng thái đã chọn.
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
