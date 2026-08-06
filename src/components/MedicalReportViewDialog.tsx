'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, FileText, Loader2 } from 'lucide-react';
import { formatVietnameseDecimal } from '@/lib/utils/medical-decimal';

type MedicineInventoryItem = {
    id?: string;
    stt: number;
    hoatChat: string;
    tenThuoc: string;
    tenDuocChatGayNghien?: string | null;
    soDangKyLuuHanh?: string | null;
    dangBaoChe: string;
    nongDoHamLuong: string;
    quyCachDongGoi: string;
    donViTinh: string;
    tonKhoKyTruoc: bigint | number | string | { toString(): string };
    nhapTrongKy: bigint | number | string | { toString(): string };
    tongSo: bigint | number | string | { toString(): string };
    xuatTrongKy: bigint | number | string | { toString(): string };
    haoHut: bigint | number | string | { toString(): string };
    tonKhoCuoiKy: bigint | number | string | { toString(): string };
};

export type MedicalReport = {
    id: string;
    kyBaoCao: string;
    tuNgay: Date | string;
    denNgay: Date | string;
    tenCoSo: string;
    soVanBan?: string | null;
    daiDienDonVi?: string | null;
    ngayBaoCao: Date | string;
    nguoiKy?: string | null;
    pdfUrl?: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi?: string | null;
    ngayDuyet?: Date | string | null;
    donVi?: {
        tenDonVi?: string | null;
    } | null;
    thuocTonKho: MedicineInventoryItem[];
};

type MedicalReportViewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: MedicalReport | null;
    isLoading: boolean;
};

function formatDate(value: Date | string | null | undefined) {
    if (!value) return '';
    return new Date(value).toLocaleDateString('vi-VN');
}

function formatNumber(value: unknown) {
    return formatVietnameseDecimal(value);
}

function getKyBaoCaoLabel(value: string) {
    if (value === 'KY_1') return 'Kỳ 1';
    if (value === 'KY_2') return 'Kỳ 2';
    return value;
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

export default function MedicalReportViewDialog({
    open,
    onOpenChange,
    report,
    isLoading,
}: MedicalReportViewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-[98vw] !w-[98vw] !max-h-[95vh] !h-[95vh] overflow-hidden flex flex-col p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl">Xem báo cáo</DialogTitle>
                    <DialogDescription>
                        Thông tin báo cáo thuốc KSDB của cơ sở khám, chữa bệnh
                    </DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex flex-1 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                    </div>
                ) : !report ? (
                    <div className="flex flex-1 items-center justify-center text-gray-500">
                        Không có dữ liệu báo cáo
                    </div>
                ) : (
                    <div className="flex-1 overflow-auto space-y-5 pr-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <div>
                                <div className="text-xs font-medium text-gray-500">Đơn vị</div>
                                <div className="mt-1 text-sm font-semibold text-gray-900">{report.donVi?.tenDonVi || ''}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Tên cơ sở</div>
                                <div className="mt-1 text-sm font-semibold text-gray-900">{report.tenCoSo}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Kỳ báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{getKyBaoCaoLabel(report.kyBaoCao)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Thời gian</div>
                                <div className="mt-1 text-sm text-gray-900">
                                    {formatDate(report.tuNgay)} - {formatDate(report.denNgay)}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Ngày báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.ngayBaoCao)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Người ký</div>
                                <div className="mt-1 text-sm text-gray-900">{report.nguoiKy || ''}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Trạng thái</div>
                                <div className="mt-1 text-sm text-gray-900">{getTrangThaiLabel(report.trangThai)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-gray-500">Trạng thái duyệt</div>
                                <div className="mt-1 text-sm text-gray-900">{getTrangThaiDuyetLabel(report.trangThaiDuyet)}</div>
                            </div>
                        </div>

                        {(report.lyDoTuChoi || report.pdfUrl) && (
                            <div className="flex flex-wrap items-center gap-3">
                                {report.pdfUrl && (
                                    <Button asChild size="sm" variant="outline" className="text-blue-700">
                                        <a href={report.pdfUrl} target="_blank" rel="noopener noreferrer">
                                            <Download className="h-4 w-4 mr-2" />
                                            Tải PDF
                                        </a>
                                    </Button>
                                )}
                                {report.lyDoTuChoi && (
                                    <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                                        <span className="font-semibold">Lý do từ chối:</span> {report.lyDoTuChoi}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="rounded-lg border border-gray-200 overflow-hidden">
                            <div className="flex items-center gap-2 border-b border-gray-200 bg-white px-4 py-3">
                                <FileText className="h-4 w-4 text-gray-500" />
                                <h3 className="text-sm font-semibold text-gray-900">Dữ liệu thuốc tồn kho</h3>
                            </div>
                            <div className="overflow-auto">
                                <table className="w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap">STT</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap min-w-[180px]">Tên thuốc</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap min-w-[220px]">Thành phần, Nồng độ/Hàm lượng</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap min-w-[220px]">Dược chất KSDB</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap min-w-[160px]">SĐK/GPNK</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Dạng bào chế</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Nồng độ/Hàm lượng</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Quy cách</th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase text-gray-600 whitespace-nowrap">ĐVT</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Tồn kỳ trước</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Nhập</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Tổng</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Xuất</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Hao hụt</th>
                                            <th className="px-3 py-3 text-right text-xs font-medium uppercase text-gray-600 whitespace-nowrap">Tồn cuối</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {report.thuocTonKho.length === 0 ? (
                                            <tr>
                                                <td colSpan={15} className="px-4 py-10 text-center text-sm text-gray-500">
                                                    Không có dữ liệu thuốc
                                                </td>
                                            </tr>
                                        ) : (
                                            report.thuocTonKho.map((item) => (
                                                <tr key={item.id || item.stt} className="hover:bg-gray-50">
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.stt}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.tenThuoc}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.hoatChat}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.tenDuocChatGayNghien || ''}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.soDangKyLuuHanh || ''}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.dangBaoChe}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.nongDoHamLuong}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.quyCachDongGoi}</td>
                                                    <td className="px-3 py-3 text-sm text-gray-900">{item.donViTinh}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono text-gray-900">{formatNumber(item.tonKhoKyTruoc)}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono text-gray-900">{formatNumber(item.nhapTrongKy)}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono text-gray-900">{formatNumber(item.tongSo)}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono text-gray-900">{formatNumber(item.xuatTrongKy)}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono text-gray-900">{formatNumber(item.haoHut)}</td>
                                                    <td className="px-3 py-3 text-right text-sm font-mono font-semibold text-gray-900">{formatNumber(item.tonKhoCuoiKy)}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
