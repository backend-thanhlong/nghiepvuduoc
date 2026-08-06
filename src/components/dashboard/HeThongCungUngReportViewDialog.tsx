'use client';

import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { HeThongCungUngReportDetail } from '@/lib/tt25-dashboard';
import { Building2, Factory, GraduationCap } from 'lucide-react';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    report: HeThongCungUngReportDetail | null;
};

function formatNumber(value: number | string) {
    return Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('vi-VN');
}

function Metric({ label, value }: { label: string; value: number | string }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-2 last:border-0">
            <span className="text-sm text-gray-600">{label}</span>
            <span className="text-right text-sm font-semibold text-gray-900">{formatNumber(value)}</span>
        </div>
    );
}

function Section({ title, icon: Icon, children }: { title: string; icon: typeof Building2; children: React.ReactNode }) {
    return (
        <section className="rounded-lg border border-gray-200 bg-white">
            <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
                <Icon className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            </div>
            <div className="px-4 py-2">{children}</div>
        </section>
    );
}

export default function HeThongCungUngReportViewDialog({ open, onOpenChange, report }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-h-[92vh] !w-[95vw] !max-w-5xl overflow-hidden p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl">Báo cáo Hệ thống cung ứng</DialogTitle>
                    <DialogDescription>Chi tiết số liệu báo cáo đã được duyệt</DialogDescription>
                </DialogHeader>

                {!report ? (
                    <div className="flex min-h-64 items-center justify-center text-gray-500">Không có dữ liệu báo cáo</div>
                ) : (
                    <div className="max-h-[76vh] space-y-5 overflow-y-auto pr-1">
                        <div className="grid gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4 md:grid-cols-2">
                            <div>
                                <div className="text-xs font-medium text-blue-700">Đơn vị</div>
                                <div className="mt-1 font-semibold text-gray-900">{report.donVi.tenDonVi}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-blue-700">Trạng thái</div>
                                <Badge className="mt-1 border-green-600 bg-green-50 text-green-700">Đã duyệt</Badge>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-blue-700">Số lượng tính đến ngày</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.soLuongTinhDenNgay)}</div>
                            </div>
                            <div>
                                <div className="text-xs font-medium text-blue-700">Ngày báo cáo</div>
                                <div className="mt-1 text-sm text-gray-900">{formatDate(report.ngayBaoCao)}</div>
                            </div>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <Section title="Hệ thống cung ứng thuốc" icon={Building2}>
                                <Metric label="Cơ sở bán buôn" value={report.soCoSoBanBuon} />
                                <Metric label="Tổng cơ sở bán lẻ" value={report.tongSoCoSoBanLe} />
                                <Metric label="Nhà thuốc" value={report.soNhaThuoc} />
                                <Metric label="Quầy thuốc" value={report.soQuayThuoc} />
                                <Metric label="Tủ thuốc" value={report.soTuThuoc} />
                                <Metric label="Cơ sở bán lẻ/10.000 dân" value={report.soCoSoBanLeTren10kDan} />
                            </Section>

                            <Section title="Sản xuất, kinh doanh mỹ phẩm" icon={Factory}>
                                <Metric label="Cơ sở sản xuất mỹ phẩm" value={report.soCoSoSanXuatMyPham} />
                                <Metric label="Phiếu công bố" value={report.soPhieuCongBo} />
                                <Metric label="Giá trị mỹ phẩm (triệu đồng)" value={report.giaTriMyPham} />
                            </Section>
                        </div>

                        <Section title="Nhân lực Dược" icon={GraduationCap}>
                            <div className="grid gap-x-8 md:grid-cols-2">
                                <Metric label="Tiến sĩ Dược/CKII" value={report.tienSyDuocCK2} />
                                <Metric label="Thạc sĩ Dược/CKI" value={report.thacSyDuocCK1} />
                                <Metric label="Dược sĩ đại học" value={report.duocSyDaiHoc} />
                                <Metric label="Dược sĩ trung cấp/kỹ thuật" value={report.duocSyTrungCapKyThuat} />
                                <Metric label="Dược tá" value={report.duocTa} />
                                <Metric label="Dược sĩ đại học/10.000 dân" value={report.duocSyDHTren10kDan} />
                            </div>
                        </Section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
