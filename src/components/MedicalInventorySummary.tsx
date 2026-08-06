'use client';

import { Fragment, useState } from 'react';
import Link from 'next/link';
import {
    BarChart3,
    Building2,
    CalendarRange,
    CheckCircle2,
    ClipboardList,
    Hash,
    PackageCheck,
    PackageMinus,
    PackagePlus,
    Pill,
    TrendingUp,
    Eye,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type {
    MedicalInventoryApprovalFilter,
    MedicalInventoryPeriodFilter,
    MedicalInventoryRegistrationRow,
    MedicalInventoryRegistrationTotals,
    MedicalInventorySummaryResult,
    MedicalInventorySummaryTab,
    MedicalInventoryUnitRow,
    MedicalInventoryUnitTotals,
} from '@/lib/actions/medical-inventory-summary';

type SuccessfulSummary = Extract<MedicalInventorySummaryResult, { success: true }>;

type MedicalInventorySummaryProps = {
    summary: SuccessfulSummary;
};

const APPROVAL_OPTIONS: Array<{ value: MedicalInventoryApprovalFilter; label: string }> = [
    { value: 'APPROVED', label: 'Đã duyệt' },
    { value: 'PENDING', label: 'Chờ duyệt' },
    { value: 'ALL', label: 'Tất cả đã nộp' },
];

const PERIOD_OPTIONS: Array<{ value: MedicalInventoryPeriodFilter; label: string }> = [
    { value: 'ALL', label: 'Tất cả kỳ' },
    { value: 'KY_1', label: 'Kỳ 1 (6 tháng)' },
    { value: 'KY_2', label: 'Kỳ 2 (1 năm)' },
];

function formatNumber(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        maximumFractionDigits: 2,
    }).format(value);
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

function createTabHref(summary: SuccessfulSummary, tab: MedicalInventorySummaryTab) {
    const params = new URLSearchParams({
        namBaoCao: String(summary.selectedYear),
        kyBaoCao: summary.selectedPeriod,
        trangThaiDuyet: summary.selectedApproval,
        tab,
    });

    return `/bao-cao/ksdb/medical/tong-hop?${params.toString()}`;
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
    icon: LucideIcon;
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

function SummaryFilters({ summary }: MedicalInventorySummaryProps) {
    return (
        <Card className="rounded-lg">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-700" />
                    <CardTitle>Bộ lọc tổng hợp</CardTitle>
                </div>
                <CardDescription>
                    Mỗi đơn vị chỉ tính báo cáo mới nhất theo năm, kỳ và trạng thái đã chọn.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form className="grid gap-4 md:grid-cols-[minmax(150px,200px)_minmax(180px,240px)_minmax(200px,260px)_auto] md:items-end">
                    <input type="hidden" name="tab" value={summary.activeTab} />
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
            </CardContent>
        </Card>
    );
}

function UnitSummaryCards({ totals }: { totals: MedicalInventoryUnitTotals }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
                title="Đơn vị đã gửi"
                value={`${formatNumber(totals.unitsSubmitted)} / ${formatNumber(totals.totalUnits)}`}
                description="Số đơn vị có báo cáo trong bộ lọc"
                icon={Building2}
            />
            <SummaryCard
                title="Số dòng thuốc"
                value={formatNumber(totals.medicineItemCount)}
                description="Tổng số dòng thuốc đang hiển thị"
                icon={ClipboardList}
            />
            <SummaryCard
                title="Nhập trong kỳ"
                value={formatNumber(totals.nhapTrongKy)}
                description="Tổng số lượng nhập trong kỳ"
                icon={PackagePlus}
            />
            <SummaryCard
                title="Tồn cuối kỳ"
                value={formatNumber(totals.tonKhoCuoiKy)}
                description="Tổng số lượng tồn cuối kỳ"
                icon={PackageCheck}
            />
        </div>
    );
}

function RegistrationSummaryCards({ totals }: { totals: MedicalInventoryRegistrationTotals }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
                title="Nhóm số đăng ký"
                value={formatNumber(totals.registrationGroupCount)}
                description="Số nhóm sau khi tổng hợp"
                icon={Hash}
            />
            <SummaryCard
                title="Số dòng thuốc"
                value={formatNumber(totals.medicineItemCount)}
                description="Tổng số dòng thuốc được gom"
                icon={ClipboardList}
            />
            <SummaryCard
                title="Xuất trong kỳ"
                value={formatNumber(totals.xuatTrongKy)}
                description="Tổng số lượng xuất trong kỳ"
                icon={PackageMinus}
            />
            <SummaryCard
                title="Tồn cuối kỳ"
                value={formatNumber(totals.tonKhoCuoiKy)}
                description="Tổng số lượng tồn cuối kỳ"
                icon={PackageCheck}
            />
        </div>
    );
}

function NumberCell({ value, strong = false }: { value: number; strong?: boolean }) {
    return (
        <td className={cn('px-3 py-3 text-right align-top', strong ? 'font-bold text-gray-900' : 'font-medium text-gray-900')}>
            {formatNumber(value)}
        </td>
    );
}

function UnitSummaryTable({
    rows,
    totals,
}: {
    rows: MedicalInventoryUnitRow[];
    totals: MedicalInventoryUnitTotals;
}) {
    const groupedRows = rows.reduce<Array<{ unitKey: string; rows: MedicalInventoryUnitRow[] }>>((groups, row) => {
        const lastGroup = groups[groups.length - 1];
        const unitKey = `${row.donViId}:${row.reportId}`;

        if (lastGroup?.unitKey === unitKey) {
            lastGroup.rows.push(row);
        } else {
            groups.push({
                unitKey,
                rows: [row],
            });
        }

        return groups;
    }, []);
    const rowNumbers = new Map(rows.map((row, index) => [row.itemId, index + 1]));

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[1800px] text-sm">
                <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                        <th className="px-3 py-3 text-center font-semibold text-gray-700">STT</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">STT thuốc</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Hoạt chất</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Tên thuốc</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Số đăng ký</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Dạng bào chế</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Nồng độ hàm lượng</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Đơn vị tính</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Kỳ</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Thời gian</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tồn kỳ trước</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Nhập trong kỳ</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tổng số</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Xuất trong kỳ</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Hao hụt</th>
                        <th className="px-3 py-3 text-right font-semibold text-gray-700">Tồn cuối kỳ</th>
                        <th className="px-3 py-3 text-left font-semibold text-gray-700">Trạng thái</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    {groupedRows.map((group) => (
                        <Fragment key={group.unitKey}>
                            <tr className="bg-blue-50">
                                <td colSpan={17} className="px-3 py-2 font-semibold text-blue-900">
                                    {group.rows[0].tenDonVi}
                                    <span className="ml-2 text-xs font-medium text-blue-700">
                                        {group.rows[0].maDonVi} - {group.rows[0].loaiDonVi || 'Chưa phân loại'} - {formatNumber(group.rows.length)} dòng thuốc
                                    </span>
                                </td>
                            </tr>
                            {group.rows.map((row) => (
                                <tr key={row.itemId} className="hover:bg-gray-50">
                                    <td className="px-3 py-3 text-center align-top font-medium text-gray-700">
                                        {rowNumbers.get(row.itemId)}
                                    </td>
                                    <td className="px-3 py-3 align-top text-gray-900">{row.stt}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">{row.hoatChat}</td>
                                    <td className="px-3 py-3 align-top font-medium text-gray-900">{row.tenThuoc}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">{row.soDangKyLuuHanh || '-'}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">{row.dangBaoChe}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">{row.nongDoHamLuong}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">{row.donViTinh}</td>
                                    <td className="px-3 py-3 align-top text-gray-900">{getPeriodLabel(row.kyBaoCao)}</td>
                                    <td className="px-3 py-3 align-top text-gray-700">
                                        {row.tuNgay} - {row.denNgay}
                                    </td>
                                    <NumberCell value={row.tonKhoKyTruoc} />
                                    <NumberCell value={row.nhapTrongKy} />
                                    <NumberCell value={row.tongSo} />
                                    <NumberCell value={row.xuatTrongKy} />
                                    <NumberCell value={row.haoHut} />
                                    <NumberCell value={row.tonKhoCuoiKy} />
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
                            <td colSpan={17} className="px-3 py-10 text-center text-gray-500">
                                Không có dữ liệu tổng hợp theo bộ lọc đã chọn.
                            </td>
                        </tr>
                    )}
                </tbody>
                <tfoot className="border-t-2 border-gray-300 bg-gray-100">
                    <tr>
                        <td className="px-3 py-3 font-bold text-gray-900" colSpan={10}>
                            Tổng cộng
                        </td>
                        <NumberCell value={totals.tonKhoKyTruoc} strong />
                        <NumberCell value={totals.nhapTrongKy} strong />
                        <NumberCell value={totals.tongSo} strong />
                        <NumberCell value={totals.xuatTrongKy} strong />
                        <NumberCell value={totals.haoHut} strong />
                        <NumberCell value={totals.tonKhoCuoiKy} strong />
                        <td className="px-3 py-3 text-gray-500">-</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}

function RegistrationSummaryTable({
    rows,
    totals,
}: {
    rows: MedicalInventoryRegistrationRow[];
    totals: MedicalInventoryRegistrationTotals;
}) {
    const [selectedRow, setSelectedRow] = useState<MedicalInventoryRegistrationRow | null>(null);

    return (
        <>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full min-w-[1700px] text-sm">
                    <thead className="bg-gray-50">
                        <tr className="border-b border-gray-200">
                            <th className="px-3 py-3 text-center font-semibold text-gray-700">STT</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Số đăng ký lưu hành</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Tên thuốc</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Hoạt chất</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Nồng độ hàm lượng</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Đơn vị tính</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Số đơn vị</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Số dòng thuốc</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Tồn kỳ trước</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Nhập trong kỳ</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Tổng số</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Xuất trong kỳ</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Hao hụt</th>
                            <th className="px-3 py-3 text-right font-semibold text-gray-700">Tồn cuối kỳ</th>
                            <th className="px-3 py-3 text-left font-semibold text-gray-700">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {rows.map((row, index) => (
                            <tr key={row.groupKey} className="hover:bg-gray-50">
                                <td className="px-3 py-3 text-center align-top font-medium text-gray-700">{index + 1}</td>
                                <td className="px-3 py-3 align-top">
                                    {row.soDangKyLuuHanh ? (
                                        <span className="font-medium text-gray-900">{row.soDangKyLuuHanh}</span>
                                    ) : (
                                        <Badge variant="outline" className="border-slate-300 bg-slate-50 text-slate-700">
                                            Chưa có số đăng ký
                                        </Badge>
                                    )}
                                </td>
                                <td className="px-3 py-3 align-top font-medium text-gray-900">{row.tenThuoc}</td>
                                <td className="px-3 py-3 align-top text-gray-700">{row.hoatChat}</td>
                                <td className="px-3 py-3 align-top text-gray-700">{row.nongDoHamLuong}</td>
                                <td className="px-3 py-3 align-top text-gray-700">{row.donViTinh}</td>
                                <NumberCell value={row.unitCount} />
                                <NumberCell value={row.medicineItemCount} />
                                <NumberCell value={row.tonKhoKyTruoc} />
                                <NumberCell value={row.nhapTrongKy} />
                                <NumberCell value={row.tongSo} />
                                <NumberCell value={row.xuatTrongKy} />
                                <NumberCell value={row.haoHut} />
                                <NumberCell value={row.tonKhoCuoiKy} />
                                <td className="px-3 py-3 align-top">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedRow(row)}
                                    >
                                        <Eye className="h-4 w-4" />
                                        Xem đơn vị
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={15} className="px-3 py-10 text-center text-gray-500">
                                    Không có dữ liệu tổng hợp theo bộ lọc đã chọn.
                                </td>
                            </tr>
                        )}
                    </tbody>
                    <tfoot className="border-t-2 border-gray-300 bg-gray-100">
                        <tr>
                            <td className="px-3 py-3 font-bold text-gray-900" colSpan={7}>
                                Tổng cộng
                            </td>
                            <NumberCell value={totals.medicineItemCount} strong />
                            <NumberCell value={totals.tonKhoKyTruoc} strong />
                            <NumberCell value={totals.nhapTrongKy} strong />
                            <NumberCell value={totals.tongSo} strong />
                            <NumberCell value={totals.xuatTrongKy} strong />
                            <NumberCell value={totals.haoHut} strong />
                            <NumberCell value={totals.tonKhoCuoiKy} strong />
                            <td className="px-3 py-3 text-gray-500">-</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <Dialog open={Boolean(selectedRow)} onOpenChange={(open) => !open && setSelectedRow(null)}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Đơn vị có thuốc</DialogTitle>
                        <DialogDescription>
                            {selectedRow?.soDangKyLuuHanh
                                ? `Số đăng ký lưu hành: ${selectedRow.soDangKyLuuHanh}`
                                : 'Nhóm thuốc chưa có số đăng ký lưu hành'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr className="border-b border-gray-200">
                                    <th className="px-3 py-3 text-center font-semibold text-gray-700">STT</th>
                                    <th className="px-3 py-3 text-left font-semibold text-gray-700">Mã đơn vị</th>
                                    <th className="px-3 py-3 text-left font-semibold text-gray-700">Đơn vị</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {selectedRow?.units.map((unit, index) => (
                                    <tr key={unit.donViId}>
                                        <td className="px-3 py-3 text-center font-medium text-gray-700">{index + 1}</td>
                                        <td className="px-3 py-3 font-medium text-gray-900">{unit.maDonVi}</td>
                                        <td className="px-3 py-3 text-gray-700">{unit.tenDonVi}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

function SummaryTabs({ summary }: MedicalInventorySummaryProps) {
    const tabs: Array<{ value: MedicalInventorySummaryTab; label: string; icon: LucideIcon }> = [
        { value: 'don-vi', label: 'Xem theo đơn vị', icon: Building2 },
        { value: 'so-dang-ky', label: 'Xem theo Số đăng ký lưu hành', icon: Hash },
    ];

    return (
        <div className="flex flex-col gap-2 sm:flex-row">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = summary.activeTab === tab.value;

                return (
                    <Button key={tab.value} variant={isActive ? 'default' : 'outline'} asChild>
                        <Link href={createTabHref(summary, tab.value)}>
                            <Icon className="h-4 w-4" />
                            {tab.label}
                        </Link>
                    </Button>
                );
            })}
        </div>
    );
}

export default function MedicalInventorySummary({ summary }: MedicalInventorySummaryProps) {
    const isUnitTab = summary.activeTab === 'don-vi';

    return (
        <div className="space-y-6">
            <SummaryFilters summary={summary} />
            {isUnitTab ? (
                <UnitSummaryCards totals={summary.unitTotals} />
            ) : (
                <RegistrationSummaryCards totals={summary.registrationTotals} />
            )}
            <Card className="rounded-lg border-blue-200 bg-blue-50/40">
                <CardHeader>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                {isUnitTab ? (
                                    <Building2 className="h-5 w-5 text-blue-700" />
                                ) : (
                                    <Pill className="h-5 w-5 text-blue-700" />
                                )}
                                <CardTitle>
                                    {isUnitTab ? 'Tổng hợp theo đơn vị' : 'Tổng hợp theo Số đăng ký lưu hành'}
                                </CardTitle>
                            </div>
                            <CardDescription className="mt-1">
                                Dữ liệu tính từ báo cáo mới nhất của mỗi đơn vị theo bộ lọc hiện tại.
                            </CardDescription>
                        </div>
                        <SummaryTabs summary={summary} />
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                        {isUnitTab ? (
                            <CheckCircle2 className="h-4 w-4 text-blue-700" />
                        ) : (
                            <TrendingUp className="h-4 w-4 text-blue-700" />
                        )}
                        {isUnitTab ? 'Bảng tổng hợp theo đơn vị' : 'Bảng tổng hợp theo số đăng ký'}
                    </div>
                    {isUnitTab ? (
                        <UnitSummaryTable rows={summary.unitRows} totals={summary.unitTotals} />
                    ) : (
                        <RegistrationSummaryTable rows={summary.registrationRows} totals={summary.registrationTotals} />
                    )}
                    <div className="flex items-start gap-2 rounded-md border border-dashed border-blue-300 bg-white p-3 text-sm text-blue-800">
                        <CalendarRange className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        Tab theo số đăng ký dùng cùng tập báo cáo mới nhất theo đơn vị như tab theo đơn vị.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
