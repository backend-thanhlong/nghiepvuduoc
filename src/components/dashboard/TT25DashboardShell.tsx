'use client';

import ChatLuongThuocNguyenLieuReportViewDialog from '@/components/ChatLuongThuocNguyenLieuReportViewDialog';
import GiaTriThuocReportViewDialog from '@/components/GiaTriThuocReportViewDialog';
import NhanLucDLSReportViewDialog from '@/components/NhanLucDLSReportViewDialog';
import ThuocTrongNuocReportViewDialog from '@/components/ThuocTrongNuocReportViewDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type {
    ChatLuongDashboardRow,
    DashboardBaseRow,
    GiaTriThuocDashboardRow,
    HeThongCungUngDashboardRow,
    NhanLucDashboardRow,
    TT25DashboardResult,
    TT25DashboardTab,
    ThuocTrongNuocDashboardRow,
} from '@/lib/tt25-dashboard';
import {
    AlertTriangle,
    BarChart3,
    Building2,
    CheckCircle2,
    Coins,
    Eye,
    Factory,
    FileCheck2,
    FlaskConical,
    GraduationCap,
    PackageCheck,
    Percent,
    Pill,
    RefreshCcw,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import HeThongCungUngReportViewDialog from './HeThongCungUngReportViewDialog';
import TT25DashboardCharts from './TT25DashboardCharts';

const TAB_CONFIG: Array<{
    value: TT25DashboardTab;
    label: string;
    shortLabel: string;
    icon: typeof Users;
}> = [
    { value: 'nhan-luc-dls', label: 'Nhân lực DLS', shortLabel: 'Nhân lực', icon: Users },
    { value: 'gia-tri-thuoc', label: 'Giá trị thuốc đã sử dụng', shortLabel: 'Giá trị thuốc', icon: Coins },
    { value: 'thuoc-trong-nuoc', label: 'Tình hình thuốc sử dụng trong nước', shortLabel: 'Thuốc trong nước', icon: Pill },
    { value: 'he-thong-cung-ung', label: 'Hệ thống cung ứng', shortLabel: 'Cung ứng', icon: Factory },
    { value: 'chat-luong-thuoc-nguyen-lieu', label: 'Chất lượng thuốc, nguyên liệu làm thuốc', shortLabel: 'Chất lượng', icon: FlaskConical },
];

type AnyDashboardRow =
    | NhanLucDashboardRow
    | GiaTriThuocDashboardRow
    | ThuocTrongNuocDashboardRow
    | HeThongCungUngDashboardRow
    | ChatLuongDashboardRow;

type TableColumn = {
    key: string;
    label: string;
    format?: 'number' | 'currency' | 'percent' | 'period';
};

function formatNumber(value: number) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value);
}

function formatCurrency(value: number) {
    return `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(value)} ₫`;
}

function formatDate(value: string | null) {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('vi-VN');
}

function formatPeriod(value: string) {
    if (value === 'KY_1') return 'Kỳ 1';
    if (value === 'KY_2') return 'Kỳ 2';
    return value || '—';
}

function formatCell(value: unknown, format: TableColumn['format']) {
    if (format === 'period') return formatPeriod(String(value || ''));
    const numericValue = Number(value || 0);
    if (format === 'currency') return formatCurrency(numericValue);
    if (format === 'percent') return `${formatNumber(numericValue)}%`;
    return formatNumber(numericValue);
}

function rowValue(row: AnyDashboardRow, key: string) {
    return (row as unknown as Record<string, unknown>)[key];
}

function buildDashboardUrl(data: TT25DashboardResult, tab: TT25DashboardTab) {
    const params = new URLSearchParams();
    params.set('tab', tab);
    params.set('namBaoCao', String(data.filters.namBaoCao));
    if (data.filters.loaiDonVi) params.set('loaiDonVi', data.filters.loaiDonVi);
    if (data.filters.nhomTuChu) params.set('nhomTuChu', data.filters.nhomTuChu);
    if (data.filters.donViId) params.set('donViId', data.filters.donViId);
    const supportsPeriod = tab === 'gia-tri-thuoc' || tab === 'thuoc-trong-nuoc' || tab === 'chat-luong-thuoc-nguyen-lieu';
    if (supportsPeriod && data.filters.kyBaoCao !== 'ALL') params.set('kyBaoCao', data.filters.kyBaoCao);
    return `/bao-cao/tt25/dashboard?${params.toString()}`;
}

function MetricCard({ title, value, description, icon: Icon, tone = 'blue' }: {
    title: string;
    value: string;
    description: string;
    icon: typeof Users;
    tone?: 'blue' | 'green' | 'amber' | 'violet' | 'red';
}) {
    const tones = {
        blue: 'bg-blue-50 text-blue-700 ring-blue-100',
        green: 'bg-green-50 text-green-700 ring-green-100',
        amber: 'bg-amber-50 text-amber-700 ring-amber-100',
        violet: 'bg-violet-50 text-violet-700 ring-violet-100',
        red: 'bg-red-50 text-red-700 ring-red-100',
    };
    return (
        <Card className="gap-3 py-5">
            <CardContent className="flex items-start justify-between gap-4 px-5">
                <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-600">{title}</div>
                    <div className="mt-2 truncate text-2xl font-bold text-gray-950">{value}</div>
                    <div className="mt-1 text-xs text-gray-500">{description}</div>
                </div>
                <div className={`rounded-xl p-2.5 ring-1 ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
            </CardContent>
        </Card>
    );
}

function getTabMetrics(data: TT25DashboardResult) {
    if (data.tab === 'gia-tri-thuoc') return [
        { title: 'Tổng giá trị sử dụng', value: formatCurrency(data.totals.tongGiaTriSuDung), description: 'Tổng các đơn vị có dữ liệu', icon: Coins, tone: 'blue' as const },
        { title: 'Thuốc generic', value: formatCurrency(data.totals.thuocGeneric), description: 'Giá trị thuốc generic', icon: Pill, tone: 'green' as const },
        { title: 'Biệt dược gốc', value: formatCurrency(data.totals.thuocBietDuocGoc), description: 'Giá trị biệt dược gốc', icon: ShieldCheck, tone: 'violet' as const },
        { title: 'Giá trị BHYT', value: formatCurrency(data.totals.giaTriBHYT), description: 'Giá trị thuốc thanh toán BHYT', icon: FileCheck2, tone: 'amber' as const },
    ];
    if (data.tab === 'thuoc-trong-nuoc') return [
        { title: 'Tổng mặt hàng', value: formatNumber(data.totals.soLuongThuocTrungThau), description: 'Mặt hàng thuốc trúng thầu', icon: PackageCheck, tone: 'blue' as const },
        { title: 'Tỷ lệ mặt hàng trong nước', value: `${formatNumber(data.totals.tyLeMathangThuocTrongNuoc)}%`, description: 'Tính từ tổng số lượng', icon: Percent, tone: 'green' as const },
        { title: 'Tổng giá trị thuốc', value: formatCurrency(data.totals.tongSoTienThuoc), description: 'Giá trị tại các đơn vị', icon: Coins, tone: 'violet' as const },
        { title: 'Tỷ lệ giá trị trong nước', value: `${formatNumber(data.totals.tyLeGiaTriThuocTrongNuoc)}%`, description: 'Tính từ tổng giá trị', icon: BarChart3, tone: 'amber' as const },
    ];
    if (data.tab === 'he-thong-cung-ung') return [
        { title: 'Cơ sở bán buôn', value: formatNumber(data.totals.soCoSoBanBuon), description: 'Tổng số cơ sở', icon: Building2, tone: 'blue' as const },
        { title: 'Cơ sở bán lẻ', value: formatNumber(data.totals.tongSoCoSoBanLe), description: 'Tổng nhà thuốc, quầy và tủ thuốc', icon: Factory, tone: 'green' as const },
        { title: 'Dược sĩ đại học', value: formatNumber(data.totals.duocSyDaiHoc), description: 'Tổng nhân lực được kê khai', icon: GraduationCap, tone: 'violet' as const },
        { title: 'Bán lẻ/10.000 dân', value: formatNumber(data.totals.avgSoCoSoBanLeTren10kDan), description: 'Trung bình các đơn vị có dữ liệu', icon: BarChart3, tone: 'amber' as const },
    ];
    if (data.tab === 'chat-luong-thuoc-nguyen-lieu') return [
        { title: 'Mẫu kiểm tra', value: formatNumber(data.totals.mauLayKiemTra), description: 'Tổng số mẫu đã lấy', icon: FlaskConical, tone: 'blue' as const },
        { title: 'Mẫu không đạt', value: formatNumber(data.totals.mauKhongDat), description: 'Mẫu không đạt chất lượng', icon: AlertTriangle, tone: 'red' as const },
        { title: 'Tỷ lệ không đạt', value: `${formatNumber(data.totals.tyLeMauKhongDat)}%`, description: 'Tính từ tổng số mẫu', icon: Percent, tone: 'amber' as const },
        { title: 'Lô thuốc giả', value: formatNumber(data.totals.loThuocGia), description: 'Số lô phát hiện được', icon: ShieldCheck, tone: 'violet' as const },
    ];
    return [
        { title: 'Sau đại học', value: formatNumber(data.totals.sauDaiHoc), description: 'Tổng nhân lực sau đại học', icon: GraduationCap, tone: 'blue' as const },
        { title: 'Đại học Dược', value: formatNumber(data.totals.daiHocDuoc), description: 'Tổng nhân lực đại học Dược', icon: Users, tone: 'green' as const },
        { title: 'Nhân lực kiêm nhiệm', value: formatNumber(data.totals.kiemNhiem), description: 'Nhân lực DLS kiêm nhiệm', icon: Building2, tone: 'amber' as const },
        { title: 'Có chứng chỉ', value: formatNumber(data.totals.coChungChi), description: 'Nhân lực có chứng chỉ DLS', icon: FileCheck2, tone: 'violet' as const },
    ];
}

function getTableColumns(tab: TT25DashboardTab): TableColumn[] {
    if (tab === 'gia-tri-thuoc') return [
        { key: 'kyBaoCao', label: 'Kỳ', format: 'period' },
        { key: 'tongGiaTriSuDung', label: 'Tổng giá trị', format: 'currency' },
        { key: 'thuocBietDuocGoc', label: 'Biệt dược gốc', format: 'currency' },
        { key: 'thuocGeneric', label: 'Generic', format: 'currency' },
        { key: 'thuocDuocLieu', label: 'Dược liệu', format: 'currency' },
        { key: 'giaTriBHYT', label: 'BHYT', format: 'currency' },
    ];
    if (tab === 'thuoc-trong-nuoc') return [
        { key: 'kyBaoCao', label: 'Kỳ', format: 'period' },
        { key: 'soLuongThuocTrungThau', label: 'Tổng mặt hàng', format: 'number' },
        { key: 'soLuongThuocTrongNuocTrungThau', label: 'Trong nước', format: 'number' },
        { key: 'tyLeMathangThuocTrongNuoc', label: 'Tỷ lệ mặt hàng', format: 'percent' },
        { key: 'tongSoTienThuoc', label: 'Tổng giá trị', format: 'currency' },
        { key: 'tyLeGiaTriThuocTrongNuoc', label: 'Tỷ lệ giá trị', format: 'percent' },
    ];
    if (tab === 'he-thong-cung-ung') return [
        { key: 'soCoSoBanBuon', label: 'Bán buôn', format: 'number' },
        { key: 'tongSoCoSoBanLe', label: 'Bán lẻ', format: 'number' },
        { key: 'soNhaThuoc', label: 'Nhà thuốc', format: 'number' },
        { key: 'soQuayThuoc', label: 'Quầy thuốc', format: 'number' },
        { key: 'duocSyDaiHoc', label: 'DS đại học', format: 'number' },
        { key: 'duocSyDHTren10kDan', label: 'DSĐH/10.000 dân', format: 'number' },
    ];
    if (tab === 'chat-luong-thuoc-nguyen-lieu') return [
        { key: 'kyBaoCao', label: 'Kỳ', format: 'period' },
        { key: 'mauLayKiemTra', label: 'Mẫu kiểm tra', format: 'number' },
        { key: 'mauKhongDat', label: 'Mẫu không đạt', format: 'number' },
        { key: 'tyLeMauKhongDat', label: 'Tỷ lệ không đạt', format: 'percent' },
        { key: 'loThuocGia', label: 'Lô thuốc giả', format: 'number' },
    ];
    return [
        { key: 'sauDaiHoc', label: 'Sau đại học', format: 'number' },
        { key: 'daiHocDuoc', label: 'Đại học Dược', format: 'number' },
        { key: 'kiemNhiem', label: 'Kiêm nhiệm', format: 'number' },
        { key: 'coChungChi', label: 'Có chứng chỉ', format: 'number' },
    ];
}

function DetailDialogs({ data, selectedId, onClose }: { data: TT25DashboardResult; selectedId: string | null; onClose: () => void }) {
    if (data.tab === 'gia-tri-thuoc') {
        const report = data.rows.find((row) => row.reportId === selectedId)?.report || null;
        return <GiaTriThuocReportViewDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && onClose()} report={report} isLoading={false} />;
    }
    if (data.tab === 'thuoc-trong-nuoc') {
        const report = data.rows.find((row) => row.reportId === selectedId)?.report || null;
        return <ThuocTrongNuocReportViewDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && onClose()} report={report} isLoading={false} />;
    }
    if (data.tab === 'he-thong-cung-ung') {
        const report = data.rows.find((row) => row.reportId === selectedId)?.report || null;
        return <HeThongCungUngReportViewDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && onClose()} report={report} />;
    }
    if (data.tab === 'chat-luong-thuoc-nguyen-lieu') {
        const report = data.rows.find((row) => row.reportId === selectedId)?.report || null;
        return <ChatLuongThuocNguyenLieuReportViewDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && onClose()} report={report} isLoading={false} />;
    }
    const report = data.rows.find((row) => row.reportId === selectedId)?.report || null;
    return <NhanLucDLSReportViewDialog open={Boolean(selectedId)} onOpenChange={(open) => !open && onClose()} report={report} isLoading={false} />;
}

function UnitTable({ data }: { data: TT25DashboardResult }) {
    const [search, setSearch] = useState('');
    const [sortKey, setSortKey] = useState('tenDonVi');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const columns = getTableColumns(data.tab);

    const filteredRows = useMemo(() => {
        const normalizedSearch = search.trim().toLocaleLowerCase('vi-VN');
        return (data.rows as AnyDashboardRow[])
            .filter((row) => !normalizedSearch || `${row.maDonVi} ${row.tenDonVi} ${row.loaiDonVi}`.toLocaleLowerCase('vi-VN').includes(normalizedSearch))
            .sort((left, right) => {
                if (left.reportId && !right.reportId) return -1;
                if (!left.reportId && right.reportId) return 1;
                const leftValue = sortKey in left ? rowValue(left, sortKey) : left.tenDonVi;
                const rightValue = sortKey in right ? rowValue(right, sortKey) : right.tenDonVi;
                const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
                    ? leftValue - rightValue
                    : String(leftValue || '').localeCompare(String(rightValue || ''), 'vi');
                return sortDirection === 'asc' ? comparison : -comparison;
            });
    }, [data.rows, search, sortDirection, sortKey]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pageRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

    const changeSort = (key: string) => {
        setSortKey((current) => {
            if (current === key) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc');
            else setSortDirection('asc');
            return key;
        });
    };

    return (
        <Card>
            <CardHeader className="border-b">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <CardTitle>Chi tiết theo đơn vị</CardTitle>
                        <CardDescription>Hiển thị đầy đủ đơn vị có và chưa có dữ liệu trong phạm vi lọc.</CardDescription>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <label className="relative block">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Tìm tên hoặc mã đơn vị" className="h-9 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64" />
                        </label>
                        <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm">
                            <option value={20}>20 dòng</option><option value={50}>50 dòng</option><option value={100}>100 dòng</option>
                        </select>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="px-0">
                <div className="table-scroll overflow-x-auto">
                    <table className="min-w-[1100px] w-full text-sm">
                        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
                            <tr>
                                <th className="px-4 py-3 text-left"><button onClick={() => changeSort('tenDonVi')} className="font-semibold hover:text-blue-700">Đơn vị</button></th>
                                <th className="px-4 py-3 text-left">Phân loại</th>
                                <th className="px-4 py-3 text-center">Trạng thái</th>
                                {columns.map((column) => <th key={column.key} className="px-4 py-3 text-right"><button onClick={() => changeSort(column.key)} className="font-semibold hover:text-blue-700">{column.label}</button></th>)}
                                <th className="px-4 py-3 text-center">Cập nhật</th>
                                <th className="px-4 py-3 text-center">Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {pageRows.map((row) => (
                                <tr key={row.donViId} className="hover:bg-blue-50/40">
                                    <td className="px-4 py-3"><div className="font-semibold text-gray-900">{row.tenDonVi}</div><div className="text-xs text-gray-500">{row.maDonVi}</div></td>
                                    <td className="px-4 py-3"><div className="text-gray-700">{row.loaiDonVi}</div><div className="text-xs text-gray-500">{row.nhomTuChu}</div></td>
                                    <td className="px-4 py-3 text-center">{row.reportId ? <Badge className="border-green-600 bg-green-50 text-green-700">Có dữ liệu</Badge> : <Badge variant="outline" className="border-gray-300 bg-gray-50 text-gray-600">Chưa có dữ liệu</Badge>}</td>
                                    {columns.map((column) => <td key={column.key} className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-800">{row.reportId ? formatCell(rowValue(row, column.key), column.format) : '—'}</td>)}
                                    <td className="whitespace-nowrap px-4 py-3 text-center text-gray-600">{formatDate(row.reportDate)}</td>
                                    <td className="px-4 py-3 text-center"><Button size="sm" variant="outline" disabled={!row.reportId} onClick={() => setSelectedId(row.reportId)}><Eye className="h-4 w-4" />Xem</Button></td>
                                </tr>
                            ))}
                            {!pageRows.length && <tr><td colSpan={columns.length + 6} className="px-4 py-12 text-center text-gray-500">Không tìm thấy đơn vị phù hợp.</td></tr>}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-col gap-3 border-t px-4 py-4 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
                    <span>Hiển thị {pageRows.length} / {filteredRows.length} đơn vị</span>
                    <div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Trước</Button><span>Trang {safePage}/{totalPages}</span><Button variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}>Sau</Button></div>
                </div>
            </CardContent>
            <DetailDialogs data={data} selectedId={selectedId} onClose={() => setSelectedId(null)} />
        </Card>
    );
}

function DashboardFilters({ data }: { data: TT25DashboardResult }) {
    const supportsPeriod = data.tab === 'gia-tri-thuoc' || data.tab === 'thuoc-trong-nuoc' || data.tab === 'chat-luong-thuoc-nguyen-lieu';
    return (
        <Card className="gap-4 py-5">
            <CardHeader className="px-5">
                <CardTitle className="text-base">Bộ lọc báo cáo</CardTitle>
                <CardDescription>Bộ lọc được lưu trên URL để có thể tải lại hoặc chia sẻ trang.</CardDescription>
            </CardHeader>
            <CardContent className="px-5">
                <form method="get" className="grid gap-4 md:grid-cols-2 xl:grid-cols-6 xl:items-end">
                    <input type="hidden" name="tab" value={data.tab} />
                    <label className="space-y-1.5 text-sm font-medium text-gray-700"><span>Năm báo cáo</span><select name="namBaoCao" defaultValue={data.filters.namBaoCao} className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm">{data.options.years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
                    {supportsPeriod ? <label className="space-y-1.5 text-sm font-medium text-gray-700"><span>Kỳ báo cáo</span><select name="kyBaoCao" defaultValue={data.filters.kyBaoCao} className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="ALL">Tất cả kỳ</option><option value="KY_1">Kỳ 1 (6 tháng)</option><option value="KY_2">Kỳ 2 (1 năm)</option></select></label> : <div className="hidden xl:block" />}
                    <label className="space-y-1.5 text-sm font-medium text-gray-700"><span>Loại đơn vị</span><select name="loaiDonVi" defaultValue={data.filters.loaiDonVi} className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="">Tất cả loại đơn vị</option>{data.options.unitTypes.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                    <label className="space-y-1.5 text-sm font-medium text-gray-700"><span>Nhóm tự chủ</span><select name="nhomTuChu" defaultValue={data.filters.nhomTuChu} className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="">Tất cả nhóm</option>{data.options.autonomyGroups.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                    <label className="space-y-1.5 text-sm font-medium text-gray-700"><span>Đơn vị</span><select name="donViId" defaultValue={data.filters.donViId} className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="">Tất cả đơn vị</option>{data.options.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.code} - {unit.name}</option>)}</select></label>
                    <div className="flex gap-2"><Button type="submit" className="flex-1"><Search className="h-4 w-4" />Áp dụng</Button><Button asChild type="button" variant="outline" size="icon" title="Đặt lại bộ lọc"><Link href={`/bao-cao/tt25/dashboard?tab=${data.tab}`}><RefreshCcw className="h-4 w-4" /></Link></Button></div>
                </form>
            </CardContent>
        </Card>
    );
}

export default function TT25DashboardShell({ data }: { data: TT25DashboardResult }) {
    const tabMetrics = getTabMetrics(data);
    const activeTab = TAB_CONFIG.find((item) => item.value === data.tab) || TAB_CONFIG[0];
    return (
        <div className="container-full mx-auto space-y-7 px-4 py-8 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-6 py-7 text-white shadow-lg">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div><div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20"><BarChart3 className="h-4 w-4" />Dữ liệu báo cáo đã duyệt</div><h1 className="text-3xl font-bold tracking-tight">Dashboard Báo cáo TT25</h1><p className="mt-2 max-w-3xl text-sm text-blue-50">Phân tích trực quan dữ liệu báo cáo của tất cả đơn vị theo từng nhóm chức năng.</p></div>
                    <div className="rounded-xl bg-white/10 px-4 py-3 text-sm ring-1 ring-white/20"><div className="text-blue-100">Tab hiện tại</div><div className="mt-1 font-semibold">{activeTab.label}</div><div className="mt-1 text-xs text-blue-100">Cập nhật gần nhất: {formatDate(data.lastUpdated)}</div></div>
                </div>
            </div>

            <DashboardFilters data={data} />

            <nav className="table-scroll flex gap-2 overflow-x-auto rounded-xl border bg-white p-2 shadow-sm" role="tablist" aria-label="Nhóm báo cáo TT25">
                {TAB_CONFIG.map((item) => { const Icon = item.icon; const active = item.value === data.tab; return <Link key={item.value} href={buildDashboardUrl(data, item.value)} role="tab" aria-selected={active} className={`flex min-w-max items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${active ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-700'}`}><Icon className="h-4 w-4" /><span className="hidden md:inline">{item.label}</span><span className="md:hidden">{item.shortLabel}</span></Link>; })}
            </nav>

            <section aria-label="Mức độ bao phủ" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard title="Tổng đơn vị" value={formatNumber(data.coverage.totalUnits)} description="Trong phạm vi bộ lọc" icon={Building2} tone="blue" />
                <MetricCard title="Đơn vị có dữ liệu" value={formatNumber(data.coverage.unitsWithData)} description="Có báo cáo phù hợp" icon={CheckCircle2} tone="green" />
                <MetricCard title="Tỷ lệ hoàn thành" value={`${formatNumber(data.coverage.completionRate)}%`} description="Đơn vị có báo cáo đã duyệt" icon={Percent} tone="violet" />
                <MetricCard title="Chưa có dữ liệu" value={formatNumber(data.coverage.unitsWithoutData)} description="Cần theo dõi, bổ sung báo cáo" icon={AlertTriangle} tone="amber" />
            </section>

            <section aria-label="Chỉ số chính" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tabMetrics.map((metric) => <MetricCard key={metric.title} {...metric} />)}</section>

            <section className="space-y-4"><div><h2 className="text-xl font-bold text-gray-950">Phân tích trực quan</h2><p className="mt-1 text-sm text-gray-500">Biểu đồ chỉ tính các đơn vị có dữ liệu hợp lệ trong bộ lọc.</p></div><TT25DashboardCharts data={data} /></section>

            <UnitTable data={data} />
        </div>
    );
}
