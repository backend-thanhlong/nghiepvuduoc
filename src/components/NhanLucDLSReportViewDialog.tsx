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

type NhanLucDLSReport = {
    id: string;
    namBaoCao: number;
    ngayBaoCao: Date | string;
    sauDaiHoc: number;
    daiHocDuoc: number;
    khac?: string | null;
    soLuongKiemNhiem: number;
    soLuongCoChungChi: number;
    tenTepDinhKem?: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi?: string | null;
    ngayDuyet?: Date | string | null;
    createdAt: Date | string;
    donVi?: {
        tenDonVi?: string | null;
    } | null;
};

type NhanLucDLSReportViewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: NhanLucDLSReport | null;
    isLoading: boolean;
};

function formatDate(value: Date | string | null | undefined) {
    if (!value) return '';
    return new Date(value).toLocaleDateString('vi-VN');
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

export default function NhanLucDLSReportViewDialog({
    open,
    onOpenChange,
    report,
    isLoading,
}: NhanLucDLSReportViewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-4xl !w-[95vw] !max-h-[90vh] overflow-hidden flex flex-col p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl">Xem báo cáo</DialogTitle>
                    <DialogDescription>
                        Thông tin báo cáo tình hình nhân lực dược lâm sàng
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
                                <div className="text-xs font-medium text-gray-500">Năm báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{report.namBaoCao}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Ngày báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.ngayBaoCao)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Ngày tạo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.createdAt)}</div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-gray-200 overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-gray-200 bg-white px-4 py-3">
                                <FileText className="h-4 w-4 text-gray-500" />
                                <h3 className="text-sm font-semibold text-gray-900">Số liệu nhân lực</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-x md:divide-y-0 divide-gray-200">
                                <div className="space-y-3 p-4">
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Sau đại học</span>
                                        <span className="font-semibold text-gray-900">{report.sauDaiHoc}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Đại học Dược</span>
                                        <span className="font-semibold text-gray-900">{report.daiHocDuoc}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Khác</span>
                                        <span className="font-semibold text-gray-900 text-right">{report.khac || '-'}</span>
                                    </div>
                                </div>
                                <div className="space-y-3 p-4">
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Số lượng kiêm nhiệm</span>
                                        <span className="font-semibold text-gray-900">{report.soLuongKiemNhiem}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Số lượng có chứng chỉ DLS</span>
                                        <span className="font-semibold text-gray-900">{report.soLuongCoChungChi}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 text-sm">
                                        <span className="text-gray-600">Tệp đính kèm</span>
                                        <span className="inline-flex max-w-[260px] items-center gap-1 truncate font-semibold text-gray-900">
                                            {report.tenTepDinhKem ? (
                                                <>
                                                    <Paperclip className="h-4 w-4 flex-shrink-0 text-blue-600" />
                                                    <span className="truncate">{report.tenTepDinhKem}</span>
                                                </>
                                            ) : (
                                                '-'
                                            )}
                                        </span>
                                    </div>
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
