'use client';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, FileDown } from 'lucide-react';
import ExcelJS from 'exceljs';
import { formatVietnameseDecimal, normalizeDecimalInput } from '@/lib/utils/medical-decimal';

type MedicineInventoryItem = {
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

type ViewMedicineDataDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    medicineData: MedicineInventoryItem[] | null;
    isLoading: boolean;
};

type ExcelCellValue = string | number;

async function downloadWorkbook(workbook: ExcelJS.Workbook, fileName: string) {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function toExcelNumber(value: unknown) {
    return Number(normalizeDecimalInput(value));
}

export default function ViewMedicineDataDialog({
    open,
    onOpenChange,
    medicineData,
    isLoading
}: ViewMedicineDataDialogProps) {

    const handleExportExcel = async () => {
        if (!medicineData || medicineData.length === 0) {
            alert('Không có dữ liệu để xuất');
            return;
        }

        const columns = [
            { header: 'STT', width: 5 },
            { header: 'Tên thuốc', width: 25 },
            { header: 'Thành phần, Nồng độ/Hàm lượng', width: 32 },
            { header: 'Tên dược chất gây nghiện, hướng thần, tiền chất', width: 42 },
            { header: 'Số đăng ký lưu hành', width: 22 },
            { header: 'Dạng bào chế', width: 15 },
            { header: 'Nồng độ/Hàm lượng', width: 20 },
            { header: 'Quy cách đóng gói', width: 20 },
            { header: 'Đơn vị tính', width: 12 },
            { header: 'Tồn kho kỳ trước', width: 18 },
            { header: 'Nhập trong kỳ', width: 15 },
            { header: 'Tổng số', width: 12 },
            { header: 'Xuất trong kỳ', width: 15 },
            { header: 'Hao hụt', width: 12 },
            { header: 'Tồn kho cuối kỳ', width: 18 },
        ];
        const excelData: Array<Record<string, ExcelCellValue>> = medicineData.map((item) => ({
            'STT': item.stt,
            'Tên thuốc': item.tenThuoc,
            'Thành phần, Nồng độ/Hàm lượng': item.hoatChat,
            'Tên dược chất gây nghiện, hướng thần, tiền chất': item.tenDuocChatGayNghien || '',
            'Số đăng ký lưu hành': item.soDangKyLuuHanh || '',
            'Dạng bào chế': item.dangBaoChe,
            'Nồng độ/Hàm lượng': item.nongDoHamLuong,
            'Quy cách đóng gói': item.quyCachDongGoi,
            'Đơn vị tính': item.donViTinh,
            'Tồn kho kỳ trước': toExcelNumber(item.tonKhoKyTruoc),
            'Nhập trong kỳ': toExcelNumber(item.nhapTrongKy),
            'Tổng số': toExcelNumber(item.tongSo),
            'Xuất trong kỳ': toExcelNumber(item.xuatTrongKy),
            'Hao hụt': toExcelNumber(item.haoHut),
            'Tồn kho cuối kỳ': toExcelNumber(item.tonKhoCuoiKy),
        }));
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Dữ liệu thuốc');

        worksheet.columns = columns.map((column) => ({
            header: column.header,
            key: column.header,
            width: column.width,
        }));
        worksheet.addRows(excelData);

        // Generate file name with timestamp
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const fileName = `DuLieuThuocTonKho_${timestamp}.xlsx`;

        await downloadWorkbook(workbook, fileName);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="!max-w-[98vw] !w-[98vw] !max-h-[95vh] !h-[95vh] overflow-hidden flex flex-col p-6"
            >
                <DialogHeader>
                    <DialogTitle className="text-xl">Dữ liệu thuốc tồn kho</DialogTitle>
                    <DialogDescription>
                        Bảng chi tiết các loại thuốc được báo cáo trong kỳ - Scroll ngang để xem tất cả các trường
                    </DialogDescription>
                </DialogHeader>

                {/* Export Excel Button */}
                <div className="flex justify-end pb-2">
                    <Button
                        onClick={handleExportExcel}
                        disabled={isLoading || !medicineData || medicineData.length === 0}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                    >
                        <FileDown className="h-4 w-4 mr-2" />
                        Tải file Excel
                    </Button>
                </div>

                <div className="flex-1 overflow-auto border-2 border-gray-200 rounded-lg">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : !medicineData || medicineData.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            Không có dữ liệu thuốc
                        </div>
                    ) : (
                        <div className="w-full h-full overflow-auto">
                            <table className="w-full divide-y divide-gray-200">
                                <thead className="bg-gradient-to-r from-blue-50 to-blue-100 sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300">
                                            STT
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[200px]">
                                            Tên thuốc
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[220px]">
                                            Thành phần, Nồng độ/Hàm lượng
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[260px]">
                                            Tên dược chất gây nghiện, hướng thần, tiền chất
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[160px]">
                                            Số đăng ký lưu hành
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[150px]">
                                            Dạng bào chế
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[150px]">
                                            Nồng độ/Hàm lượng
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[150px]">
                                            Quy cách đóng gói
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[120px]">
                                            Đơn vị tính
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[140px]">
                                            Tồn kho kỳ trước
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[140px]">
                                            Nhập trong kỳ
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[120px] bg-blue-100">
                                            Tổng số
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[140px]">
                                            Xuất trong kỳ
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[120px]">
                                            Hao hụt
                                        </th>
                                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap min-w-[140px] bg-green-100">
                                            Tồn kho cuối kỳ
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {medicineData.map((item) => (
                                        <tr key={item.stt} className="hover:bg-blue-50 transition-colors">
                                            <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-center border-r border-gray-200">
                                                {item.stt}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.tenThuoc}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.hoatChat}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.tenDuocChatGayNghien || ''}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.soDangKyLuuHanh || ''}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.dangBaoChe}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.nongDoHamLuong}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.quyCachDongGoi}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.donViTinh}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {formatVietnameseDecimal(item.tonKhoKyTruoc)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {formatVietnameseDecimal(item.nhapTrongKy)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono font-semibold bg-blue-50 border-r border-gray-200">
                                                {formatVietnameseDecimal(item.tongSo)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {formatVietnameseDecimal(item.xuatTrongKy)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {formatVietnameseDecimal(item.haoHut)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono font-semibold bg-green-50">
                                                {formatVietnameseDecimal(item.tonKhoCuoiKy)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between text-sm bg-gray-50 px-4 py-3 border-t-2 border-gray-200 rounded-b-lg">
                    <span className="font-semibold text-gray-700">
                        Tổng số dòng: <span className="text-blue-600">{medicineData?.length || 0}</span>
                    </span>
                    <span className="text-gray-500 text-xs">
                        💡 Scroll ngang để xem tất cả 15 trường dữ liệu
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    );
}
