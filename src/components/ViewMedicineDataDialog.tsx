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
import * as XLSX from 'xlsx';

type MedicineInventoryItem = {
    stt: number;
    hoatChat: string;
    tenThuoc: string;
    dangBaoChe: string;
    nongDoHamLuong: string;
    quyCachDongGoi: string;
    donViTinh: string;
    tonKhoKyTruoc: bigint;
    nhapTrongKy: bigint;
    tongSo: bigint;
    xuatTrongKy: bigint;
    haoHut: bigint;
    tonKhoCuoiKy: bigint;
};

type ViewMedicineDataDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    medicineData: MedicineInventoryItem[] | null;
    isLoading: boolean;
};

export default function ViewMedicineDataDialog({
    open,
    onOpenChange,
    medicineData,
    isLoading
}: ViewMedicineDataDialogProps) {

    const handleExportExcel = () => {
        if (!medicineData || medicineData.length === 0) {
            alert('Không có dữ liệu để xuất');
            return;
        }

        // Prepare data for Excel
        const excelData = medicineData.map((item) => ({
            'STT': item.stt,
            'Hoạt chất': item.hoatChat,
            'Tên thuốc': item.tenThuoc,
            'Dạng bào chế': item.dangBaoChe,
            'Nồng độ/Hàm lượng': item.nongDoHamLuong,
            'Quy cách đóng gói': item.quyCachDongGoi,
            'Đơn vị tính': item.donViTinh,
            'Tồn kho kỳ trước': item.tonKhoKyTruoc.toString(),
            'Nhập trong kỳ': item.nhapTrongKy.toString(),
            'Tổng số': item.tongSo.toString(),
            'Xuất trong kỳ': item.xuatTrongKy.toString(),
            'Hao hụt': item.haoHut.toString(),
            'Tồn kho cuối kỳ': item.tonKhoCuoiKy.toString(),
        }));

        // Create worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Set column widths
        const columnWidths = [
            { wch: 5 },  // STT
            { wch: 20 }, // Hoạt chất
            { wch: 25 }, // Tên thuốc
            { wch: 15 }, // Dạng bào chế
            { wch: 20 }, // Nồng độ/Hàm lượng
            { wch: 20 }, // Quy cách đóng gói
            { wch: 12 }, // Đơn vị tính
            { wch: 18 }, // Tồn kho kỳ trước
            { wch: 15 }, // Nhập trong kỳ
            { wch: 12 }, // Tổng số
            { wch: 15 }, // Xuất trong kỳ
            { wch: 12 }, // Hao hụt
            { wch: 18 }, // Tồn kho cuối kỳ
        ];
        worksheet['!cols'] = columnWidths;

        // Create workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Dữ liệu thuốc');

        // Generate file name with timestamp
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const fileName = `DuLieuThuocTonKho_${timestamp}.xlsx`;

        // Download file
        XLSX.writeFile(workbook, fileName);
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
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[180px]">
                                            Hoạt chất
                                        </th>
                                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider whitespace-nowrap border-r border-gray-300 min-w-[200px]">
                                            Tên thuốc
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
                                                {item.hoatChat}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                {item.tenThuoc}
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
                                                {item.tonKhoKyTruoc.toString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {item.nhapTrongKy.toString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono font-semibold bg-blue-50 border-r border-gray-200">
                                                {item.tongSo.toString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {item.xuatTrongKy.toString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono border-r border-gray-200">
                                                {item.haoHut.toString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-mono font-semibold bg-green-50">
                                                {item.tonKhoCuoiKy.toString()}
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
                        💡 Scroll ngang để xem tất cả 13 trường dữ liệu
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    );
}
