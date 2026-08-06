'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { CHAT_LUONG_COLUMNS, CHAT_LUONG_ROWS, type ChatLuongData } from '@/lib/bao-cao-chat-luong-thuoc';
import { Loader2 } from 'lucide-react';

export type ChatLuongThuocNguyenLieuReport = {
    id: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    duLieu: ChatLuongData;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi?: string | null;
    ngayDuyet?: string | null;
    createdAt: string;
    donVi?: {
        tenDonVi?: string | null;
    } | null;
};

type ChatLuongThuocNguyenLieuReportViewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: ChatLuongThuocNguyenLieuReport | null;
    isLoading: boolean;
};

function formatDate(value: string | null | undefined) {
    if (!value) return '';
    return new Date(value).toLocaleDateString('vi-VN');
}

function formatValue(value: number, valueType: string) {
    if (valueType === 'percent') return `${value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`;
    return value.toLocaleString('vi-VN');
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

export default function ChatLuongThuocNguyenLieuReportViewDialog({
    open,
    onOpenChange,
    report,
    isLoading,
}: ChatLuongThuocNguyenLieuReportViewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-[96vw] !w-[96vw] !max-h-[92vh] overflow-hidden flex flex-col p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl">Xem báo cáo</DialogTitle>
                    <DialogDescription>
                        Thông tin báo cáo chất lượng thuốc, nguyên liệu làm thuốc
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

                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                            <table className="min-w-[1600px] w-full border-collapse bg-white text-sm">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th rowSpan={2} className="sticky left-0 z-20 w-16 border-b border-r border-gray-200 bg-gray-50 px-3 py-3 text-center font-semibold text-gray-700">TT</th>
                                        <th rowSpan={2} className="sticky left-16 z-20 w-80 border-b border-r border-gray-200 bg-gray-50 px-3 py-3 text-left font-semibold text-gray-700">Chỉ tiêu</th>
                                        <th rowSpan={2} className="w-24 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Đơn vị tính</th>
                                        <th rowSpan={2} className="w-32 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Tổng số</th>
                                        <th colSpan={7} className="border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Mẫu lấy là thuốc</th>
                                        <th rowSpan={2} className="w-40 border-b border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Mẫu lấy là nguyên liệu làm thuốc</th>
                                    </tr>
                                    <tr className="bg-gray-50">
                                        {CHAT_LUONG_COLUMNS.slice(1, 8).map((column) => (
                                            <th key={column.key} className="w-36 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">
                                                {column.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {CHAT_LUONG_ROWS.map((row) => (
                                        <tr key={row.key}>
                                            <td className="sticky left-0 z-10 border-r border-gray-200 bg-white px-3 py-2 text-center font-medium text-gray-700">{row.stt}</td>
                                            <td className="sticky left-16 z-10 border-r border-gray-200 bg-white px-3 py-2 text-gray-900">{row.chiTieu}</td>
                                            <td className="border-r border-gray-200 px-3 py-2 text-center text-gray-600">{row.donViTinh}</td>
                                            {CHAT_LUONG_COLUMNS.map((column) => (
                                                <td key={column.key} className="border-r border-gray-100 px-3 py-2 text-right font-medium text-gray-900">
                                                    {formatValue(report.duLieu[row.key][column.key], row.valueType)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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
