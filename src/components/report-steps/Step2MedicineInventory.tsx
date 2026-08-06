'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Plus } from 'lucide-react';

export type MedicineRow = {
    id: string; // Temporary ID for React key
    stt: number;
    hoatChat: string;
    tenThuoc: string;
    dangBaoChe: string;
    nongDoHamLuong: string;
    quyCachDongGoi: string;
    donViTinh: string;
    tonKhoKyTruoc: string;
    nhapTrongKy: string;
    tongSo: string;
    xuatTrongKy: string;
    haoHut: string;
    tonKhoCuoiKy: string;
};

type Props = {
    initialData?: MedicineRow[];
    onNext: (data: MedicineRow[]) => void;
    onPrevious: () => void;
};

let stepMedicineRowCounter = 0;

export default function Step2MedicineInventory({ initialData, onNext, onPrevious }: Props) {
    const [rows, setRows] = useState<MedicineRow[]>(
        initialData && initialData.length > 0
            ? initialData
            : [createEmptyRow(1)]
    );

    function createEmptyRow(stt: number): MedicineRow {
        stepMedicineRowCounter += 1;
        return {
            id: `step-medicine-row-${stepMedicineRowCounter}`,
            stt,
            hoatChat: '',
            tenThuoc: '',
            dangBaoChe: '',
            nongDoHamLuong: '',
            quyCachDongGoi: '',
            donViTinh: '',
            tonKhoKyTruoc: '0',
            nhapTrongKy: '0',
            tongSo: '0',
            xuatTrongKy: '0',
            haoHut: '0',
            tonKhoCuoiKy: '0',
        };
    }

    const addRow = () => {
        const newRow = createEmptyRow(rows.length + 1);
        setRows([...rows, newRow]);
    };

    const removeRow = (id: string) => {
        if (rows.length === 1) return; // Keep at least one row
        const newRows = rows.filter((row) => row.id !== id);
        // Renumber STT
        newRows.forEach((row, index) => {
            row.stt = index + 1;
        });
        setRows(newRows);
    };

    const updateRow = (id: string, field: keyof MedicineRow, value: string) => {
        const newRows = rows.map((row) => {
            if (row.id === id) {
                const updatedRow = { ...row, [field]: value };

                // Auto-calculate Tổng số = Tồn kho kỳ trước + Nhập trong kỳ
                if (field === 'tonKhoKyTruoc' || field === 'nhapTrongKy') {
                    const tonKho = BigInt(updatedRow.tonKhoKyTruoc || '0');
                    const nhap = BigInt(updatedRow.nhapTrongKy || '0');
                    updatedRow.tongSo = (tonKho + nhap).toString();
                }

                // Auto-calculate Tồn kho cuối kỳ = Tổng số - Xuất trong kỳ - Hao hụt
                if (field === 'tongSo' || field === 'xuatTrongKy' || field === 'haoHut' || field === 'tonKhoKyTruoc' || field === 'nhapTrongKy') {
                    const tong = BigInt(updatedRow.tongSo || '0');
                    const xuat = BigInt(updatedRow.xuatTrongKy || '0');
                    const hao = BigInt(updatedRow.haoHut || '0');
                    updatedRow.tonKhoCuoiKy = (tong - xuat - hao).toString();
                }

                return updatedRow;
            }
            return row;
        });
        setRows(newRows);
    };

    const handleNext = () => {
        // Validate that at least one row has data
        const hasData = rows.some((row) => row.hoatChat || row.tenThuoc);
        if (!hasData) {
            alert('Vui lòng nhập ít nhất một dòng dữ liệu');
            return;
        }
        onNext(rows);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold">Bước 2: Dữ liệu thuốc tồn kho</h2>
                    <p className="text-sm text-gray-500 mt-1 md:hidden">Vuốt sang trái để xem thêm cột</p>
                </div>
                <Button onClick={addRow} variant="outline" className="flex items-center gap-2 touch-target">
                    <Plus className="h-4 w-4" />
                    Thêm dòng
                </Button>
            </div>

            <div className="overflow-x-auto border rounded-lg table-scroll bg-white">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">STT</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tên thuốc</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Thành phần, Nồng độ/Hàm lượng</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Dạng bào chế</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Nồng độ/Hàm lượng</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Quy cách đóng gói</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Đơn vị tính</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tồn kho kỳ trước</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Nhập trong kỳ</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tổng số</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Xuất trong kỳ</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Hao hụt</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tồn kho cuối kỳ</th>
                            <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {rows.map((row) => (
                            <tr key={row.id}>
                                <td className="px-3 py-2 text-center">{row.stt}</td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.tenThuoc}
                                        onChange={(e) => updateRow(row.id, 'tenThuoc', e.target.value)}
                                        className="min-w-[150px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.hoatChat}
                                        onChange={(e) => updateRow(row.id, 'hoatChat', e.target.value)}
                                        className="min-w-[180px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.dangBaoChe}
                                        onChange={(e) => updateRow(row.id, 'dangBaoChe', e.target.value)}
                                        className="min-w-[120px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.nongDoHamLuong}
                                        onChange={(e) => updateRow(row.id, 'nongDoHamLuong', e.target.value)}
                                        className="min-w-[120px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.quyCachDongGoi}
                                        onChange={(e) => updateRow(row.id, 'quyCachDongGoi', e.target.value)}
                                        className="min-w-[120px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        value={row.donViTinh}
                                        onChange={(e) => updateRow(row.id, 'donViTinh', e.target.value)}
                                        className="min-w-[100px]"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.tonKhoKyTruoc}
                                        onChange={(e) => updateRow(row.id, 'tonKhoKyTruoc', e.target.value)}
                                        className="min-w-[100px]"
                                        min="0"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.nhapTrongKy}
                                        onChange={(e) => updateRow(row.id, 'nhapTrongKy', e.target.value)}
                                        className="min-w-[100px]"
                                        min="0"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.tongSo}
                                        readOnly
                                        className="min-w-[100px] bg-gray-50"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.xuatTrongKy}
                                        onChange={(e) => updateRow(row.id, 'xuatTrongKy', e.target.value)}
                                        className="min-w-[100px]"
                                        min="0"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.haoHut}
                                        onChange={(e) => updateRow(row.id, 'haoHut', e.target.value)}
                                        className="min-w-[100px]"
                                        min="0"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Input
                                        type="number"
                                        value={row.tonKhoCuoiKy}
                                        readOnly
                                        className="min-w-[100px] bg-gray-50"
                                    />
                                </td>
                                <td className="px-3 py-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeRow(row.id)}
                                        disabled={rows.length === 1}
                                    >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                <Button onClick={onPrevious} variant="outline" className="touch-target">
                    ← Quay lại
                </Button>
                <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700 touch-target">
                    Tiếp theo →
                </Button>
            </div>
        </div>
    );
}
