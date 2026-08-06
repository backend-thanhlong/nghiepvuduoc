'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { FileText, Loader2, Paperclip } from 'lucide-react';

export type GiaTriThuocReport = {
    id: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    tongGiaTriSuDung: string;
    thuocBietDuocGoc: string;
    thuocGeneric: string;
    thuocDuocLieu: string;
    khangSinh: string;
    vacXin: string;
    sinhPham: string;
    thuocPhongXa: string;
    giaTriBHYT: string;
    giaTriVienTro: string;
    tenTepDinhKem?: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi?: string | null;
    ngayDuyet?: string | null;
    createdAt: string;
    donVi?: {
        tenDonVi?: string | null;
    } | null;
};

type GiaTriThuocReportViewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: GiaTriThuocReport | null;
    isLoading: boolean;
};

function formatDate(value: string | null | undefined) {
    if (!value) return '';
    return new Date(value).toLocaleDateString('vi-VN');
}

function formatCurrency(value: string | null | undefined) {
    if (!value) return '0 VNĐ';

    const numberValue = Number(value);

    if (!Number.isFinite(numberValue)) {
        return '0 VNĐ';
    }

    return `${numberValue.toLocaleString('vi-VN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })} VNĐ`;
}

function getPeriodLabel(value: string) {
    return value === 'KY_1' ? 'Kỳ 1 (6 tháng)' : 'Kỳ 2 (1 năm)';
}

function getTrangThaiLabel(value: string) {
    if (value === 'DRAFT') return 'Nháp';
    if (value === 'SUBMITTED') return 'Đã nộp';
    return value;
}

function getTrangThaiDuyetLabel(value: string) {
    if (value === 'PENDING') return 'Chờ duyệt';
    if (value === 'APPROVED') return 'Đã duyệt';
    if (value === 'REJECTED') return 'Đã từ chối';
    return value;
}

function getApprovalBadgeClass(value: string) {
    if (value === 'APPROVED') return 'bg-green-500 text-white border-green-500';
    if (value === 'REJECTED') return '';
    return 'bg-yellow-500 text-white border-yellow-500';
}

function MoneyRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
    return (
        <div className="flex justify-between gap-4 text-sm">
            <span className="text-gray-600">{label}</span>
            <span className={strong ? 'font-bold text-blue-700 text-right' : 'font-semibold text-gray-900 text-right'}>
                {formatCurrency(value)}
            </span>
        </div>
    );
}

export default function GiaTriThuocReportViewDialog({
    open,
    onOpenChange,
    report,
    isLoading,
}: GiaTriThuocReportViewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-4xl !w-[95vw] !max-h-[90vh] overflow-hidden flex flex-col p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl">Xem báo cáo</DialogTitle>
                    <DialogDescription>
                        Thông tin báo cáo giá trị thuốc đã sử dụng
                    </DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex min-h-[260px] items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                    </div>
                ) : !report ? (
                    <div className="flex min-h-[260px] items-center justify-center text-gray-500">
                        Không có dữ liệu báo cáo
                    </div>
                ) : (
                    <div className="overflow-auto space-y-5 pr-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <div>
                                <div className="text-xs font-medium text-gray-500">Đơn vị</div>
                                <div className="mt-1 text-sm font-semibold text-gray-900">{report.donVi?.tenDonVi || ''}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Kỳ báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{getPeriodLabel(report.kyBaoCao)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Thời gian báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.tuNgay)} - {formatDate(report.denNgay)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Ngày tạo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.createdAt)}</div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-gray-200 overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-gray-200 bg-white px-4 py-3">
                                <FileText className="h-4 w-4 text-gray-500" />
                                <h3 className="text-sm font-semibold text-gray-900">Giá trị thuốc</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-x md:divide-y-0 divide-gray-200">
                                <div className="space-y-3 p-4">
                                    <MoneyRow label="Tổng giá trị sử dụng thuốc" value={report.tongGiaTriSuDung} strong />
                                    <MoneyRow label="Thuốc biệt dược gốc" value={report.thuocBietDuocGoc} />
                                    <MoneyRow label="Thuốc generic" value={report.thuocGeneric} />
                                    <MoneyRow label="Thuốc dược liệu" value={report.thuocDuocLieu} />
                                    <MoneyRow label="Kháng sinh" value={report.khangSinh} />
                                </div>
                                <div className="space-y-3 p-4">
                                    <MoneyRow label="Vắc xin" value={report.vacXin} />
                                    <MoneyRow label="Sinh phẩm" value={report.sinhPham} />
                                    <MoneyRow label="Thuốc phóng xạ và hợp chất đánh dấu" value={report.thuocPhongXa} />
                                    <MoneyRow label="Giá trị sử dụng thuốc BHYT" value={report.giaTriBHYT} />
                                    <MoneyRow label="Giá trị thuốc được viện trợ, viện trợ nhân đạo" value={report.giaTriVienTro} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="text-sm text-gray-600">Trạng thái:</div>
                                <Badge variant={report.trangThai === 'DRAFT' ? 'secondary' : 'default'}>
                                    {getTrangThaiLabel(report.trangThai)}
                                </Badge>
                                {report.trangThai === 'SUBMITTED' && (
                                    <Badge
                                        variant={report.trangThaiDuyet === 'REJECTED' ? 'destructive' : 'outline'}
                                        className={getApprovalBadgeClass(report.trangThaiDuyet)}
                                    >
                                        {getTrangThaiDuyetLabel(report.trangThaiDuyet)}
                                    </Badge>
                                )}
                            </div>
                            {report.tenTepDinhKem && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Paperclip className="h-4 w-4 text-blue-600" />
                                    <span className="font-medium text-gray-900">{report.tenTepDinhKem}</span>
                                </div>
                            )}
                            {report.ngayDuyet && (
                                <div className="text-sm text-gray-600">
                                    Ngày xử lý: <span className="font-medium text-gray-900">{formatDate(report.ngayDuyet)}</span>
                                </div>
                            )}
                            {report.lyDoTuChoi && (
                                <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                                    <span className="font-semibold">Lý do từ chối:</span> {report.lyDoTuChoi}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
