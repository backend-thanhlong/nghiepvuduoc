'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, Loader2 } from 'lucide-react';
import { createBaoCaoCoSoKCB, saveThuocTonKho, completeReport } from '@/lib/actions/bao-cao-co-so-kcb';

type Step1Data = {
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    tenCoSo: string;
    ngayBaoCao: string;
};

type MedicineRow = {
    id: string;
    stt: number;
    hoatChat: string;
    tenThuoc: string;
    tenDuocChatGayNghien: string;
    soDangKyLuuHanh: string;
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

type BaoCaoCoSoKCBFormProps = {
    onSuccess?: () => void;
    userRole?: string;
    donViTen?: string;
};

function createEmptyRow(stt: number): MedicineRow {
    return {
        id: Math.random().toString(36).substr(2, 9),
        stt,
        hoatChat: '',
        tenThuoc: '',
        tenDuocChatGayNghien: '',
        soDangKyLuuHanh: '',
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

export default function BaoCaoCoSoKCBForm({ onSuccess, userRole, donViTen }: BaoCaoCoSoKCBFormProps) {
    // Step 1 data
    const [formData, setFormData] = useState<Step1Data>({
        kyBaoCao: 'KY_1',
        tuNgay: '',
        denNgay: '',
        tenCoSo: userRole !== 'ADMIN' && donViTen ? donViTen : '',
        ngayBaoCao: '',
    });

    // Set default date on client side only
    useEffect(() => {
        if (!formData.ngayBaoCao) {
            setFormData(prev => ({
                ...prev,
                ngayBaoCao: new Date().toISOString().split('T')[0]
            }));
        }
    }, []);

    const [errors, setErrors] = useState<Record<string, string>>({});

    // Step 2 data
    const [medicineRows, setMedicineRows] = useState<MedicineRow[]>([createEmptyRow(1)]);

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle form field changes
    const handleChange = (field: keyof Step1Data, value: string) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    // Medicine table functions
    const addRow = () => {
        const newRow = createEmptyRow(medicineRows.length + 1);
        setMedicineRows([...medicineRows, newRow]);
    };

    const removeRow = (id: string) => {
        if (medicineRows.length === 1) return;
        const newRows = medicineRows.filter((row) => row.id !== id);
        newRows.forEach((row, index) => {
            row.stt = index + 1;
        });
        setMedicineRows(newRows);
    };

    const updateRow = (id: string, field: keyof MedicineRow, value: string) => {
        const newRows = medicineRows.map((row) => {
            if (row.id === id) {
                const updatedRow = { ...row, [field]: value };

                // Auto-calculate Tổng số
                if (field === 'tonKhoKyTruoc' || field === 'nhapTrongKy') {
                    const tonKho = BigInt(updatedRow.tonKhoKyTruoc || '0');
                    const nhap = BigInt(updatedRow.nhapTrongKy || '0');
                    updatedRow.tongSo = (tonKho + nhap).toString();
                }

                // Auto-calculate Tồn kho cuối kỳ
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
        setMedicineRows(newRows);
    };

    // Validation
    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.tuNgay) newErrors.tuNgay = 'Vui lòng chọn ngày bắt đầu';
        if (!formData.denNgay) newErrors.denNgay = 'Vui lòng chọn ngày kết thúc';
        if (!formData.tenCoSo) newErrors.tenCoSo = 'Vui lòng nhập tên cơ sở';
        if (!formData.ngayBaoCao) newErrors.ngayBaoCao = 'Vui lòng chọn ngày báo cáo';

        // Validate date range
        if (formData.tuNgay && formData.denNgay) {
            if (new Date(formData.tuNgay) > new Date(formData.denNgay)) {
                newErrors.denNgay = 'Ngày kết thúc phải sau ngày bắt đầu';
            }
        }

        // Validate medicine data
        const hasData = medicineRows.some((row) => row.hoatChat || row.tenThuoc);
        if (!hasData) {
            newErrors.medicine = 'Vui lòng nhập ít nhất một dòng dữ liệu thuốc';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle submission
    const handleComplete = async () => {
        if (!validate()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // 1. Create report in database (pass empty strings for removed fields)
            const createResult = await createBaoCaoCoSoKCB({
                kyBaoCao: formData.kyBaoCao,
                tuNgay: new Date(formData.tuNgay),
                denNgay: new Date(formData.denNgay),
                tenCoSo: formData.tenCoSo,
                soVanBan: '', // Removed field
                daiDienDonVi: '', // Removed field
                ngayBaoCao: new Date(formData.ngayBaoCao),
            });

            if (!createResult.success || !createResult.data) {
                throw new Error(createResult.message || 'Lỗi khi tạo báo cáo');
            }

            const newBaoCaoId = createResult.data.id;

            // 2. Save medicine data
            const items = medicineRows
                .filter(row => row.hoatChat || row.tenThuoc) // Only save rows with data
                .map((row) => ({
                    stt: row.stt,
                    hoatChat: row.hoatChat,
                    tenThuoc: row.tenThuoc,
                    tenDuocChatGayNghien: row.tenDuocChatGayNghien || null,
                    soDangKyLuuHanh: row.soDangKyLuuHanh || null,
                    dangBaoChe: row.dangBaoChe,
                    nongDoHamLuong: row.nongDoHamLuong,
                    quyCachDongGoi: row.quyCachDongGoi,
                    donViTinh: row.donViTinh,
                    tonKhoKyTruoc: BigInt(row.tonKhoKyTruoc || '0'),
                    nhapTrongKy: BigInt(row.nhapTrongKy || '0'),
                    tongSo: BigInt(row.tongSo || '0'),
                    xuatTrongKy: BigInt(row.xuatTrongKy || '0'),
                    haoHut: BigInt(row.haoHut || '0'),
                    tonKhoCuoiKy: BigInt(row.tonKhoCuoiKy || '0'),
                }));

            const saveMedicineResult = await saveThuocTonKho(newBaoCaoId, items);
            if (!saveMedicineResult.success) {
                throw new Error(saveMedicineResult.message || 'Lỗi khi lưu dữ liệu thuốc');
            }

            // 3. Complete report (no PDF, no signature required)
            const completeResult = await completeReport(newBaoCaoId, '');

            if (completeResult.success) {
                alert('Đã lưu nháp báo cáo thành công! Bạn có thể xem lại và nộp báo cáo trong danh sách.');
                if (onSuccess) {
                    onSuccess();
                } else {
                    window.location.href = '/bao-cao/ksdb/medical';
                }
            } else {
                throw new Error(completeResult.message || 'Lỗi khi hoàn thành báo cáo');
            }
        } catch (error: any) {
            console.error('Error completing report:', error);
            alert(error.message || 'Đã xảy ra lỗi khi hoàn thành báo cáo');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 space-y-8">
            {/* Section 1: Thông tin chung */}
            <div className="space-y-6">
                <h2 className="text-xl font-semibold border-b pb-2">Thông tin chung</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Report Period Selection */}
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="kyBaoCao">Kỳ báo cáo *</Label>
                        <select
                            id="kyBaoCao"
                            value={formData.kyBaoCao}
                            onChange={(e) => handleChange('kyBaoCao', e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="KY_1">Kỳ 1 (Quý I)</option>
                            <option value="KY_2">Kỳ 2 (Quý II)</option>
                            <option value="KY_3">Kỳ 3 (Quý III)</option>
                            <option value="KY_4">Kỳ 4 (Quý IV)</option>
                        </select>
                    </div>

                    {/* Date Range */}
                    <div className="space-y-2">
                        <Label htmlFor="tuNgay">Từ ngày *</Label>
                        <Input
                            id="tuNgay"
                            type="date"
                            value={formData.tuNgay}
                            onChange={(e) => handleChange('tuNgay', e.target.value)}
                            className={errors.tuNgay ? 'border-red-500' : ''}
                        />
                        {errors.tuNgay && <p className="text-sm text-red-500">{errors.tuNgay}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="denNgay">Đến ngày *</Label>
                        <Input
                            id="denNgay"
                            type="date"
                            value={formData.denNgay}
                            onChange={(e) => handleChange('denNgay', e.target.value)}
                            className={errors.denNgay ? 'border-red-500' : ''}
                        />
                        {errors.denNgay && <p className="text-sm text-red-500">{errors.denNgay}</p>}
                    </div>

                    {/* Facility Name */}
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="tenCoSo">Tên cơ sở *</Label>
                        <Input
                            id="tenCoSo"
                            type="text"
                            value={formData.tenCoSo}
                            onChange={(e) => handleChange('tenCoSo', e.target.value)}
                            placeholder="Nhập tên cơ sở khám, chữa bệnh"
                            className={errors.tenCoSo ? 'border-red-500' : ''}
                            disabled={userRole !== 'ADMIN' && !!donViTen}
                        />
                        {userRole !== 'ADMIN' && donViTen && (
                            <p className="text-sm text-blue-600">
                                ℹ️ Tên cơ sở được tự động điền từ thông tin đơn vị của bạn
                            </p>
                        )}
                        {errors.tenCoSo && <p className="text-sm text-red-500">{errors.tenCoSo}</p>}
                    </div>

                    {/* Report Date */}
                    <div className="space-y-2">
                        <Label htmlFor="ngayBaoCao">Ngày báo cáo *</Label>
                        <Input
                            id="ngayBaoCao"
                            type="date"
                            value={formData.ngayBaoCao}
                            onChange={(e) => handleChange('ngayBaoCao', e.target.value)}
                            className={errors.ngayBaoCao ? 'border-red-500' : ''}
                        />
                        {errors.ngayBaoCao && <p className="text-sm text-red-500">{errors.ngayBaoCao}</p>}
                    </div>
                </div>
            </div>

            {/* Section 2: Dữ liệu thuốc tồn kho */}
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-2">
                    <div>
                        <h2 className="text-xl font-semibold">Dữ liệu thuốc tồn kho</h2>
                        <p className="text-sm text-gray-500 mt-1 md:hidden">Vuốt sang trái để xem thêm cột</p>
                    </div>
                    <Button onClick={addRow} variant="outline" className="flex items-center gap-2 touch-target">
                        <Plus className="h-4 w-4" />
                        Thêm dòng
                    </Button>
                </div>

                {errors.medicine && (
                    <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{errors.medicine}</p>
                )}

                <div className="overflow-x-auto border rounded-lg table-scroll bg-white">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">STT</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Hoạt chất</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tên thuốc</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tên dược chất gây nghiện, hướng thần, tiền chất, nồng độ/hàm lượng tương ứng</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Số đăng ký lưu hành/Số GPNK</th>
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
                            {medicineRows.map((row) => (
                                <tr key={row.id}>
                                    <td className="px-3 py-2 text-center">{row.stt}</td>
                                    <td className="px-3 py-2">
                                        <Input
                                            value={row.hoatChat}
                                            onChange={(e) => updateRow(row.id, 'hoatChat', e.target.value)}
                                            className="min-w-[150px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            value={row.tenThuoc}
                                            onChange={(e) => updateRow(row.id, 'tenThuoc', e.target.value)}
                                            className="min-w-[150px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            value={row.tenDuocChatGayNghien}
                                            onChange={(e) => updateRow(row.id, 'tenDuocChatGayNghien', e.target.value)}
                                            className="min-w-[200px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            value={row.soDangKyLuuHanh}
                                            onChange={(e) => updateRow(row.id, 'soDangKyLuuHanh', e.target.value)}
                                            className="min-w-[150px]"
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
                                            disabled={medicineRows.length === 1}
                                        >
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Action Button */}
            <div className="flex justify-end pt-4 border-t">
                <Button
                    onClick={handleComplete}
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Đang xử lý...
                        </>
                    ) : (
                        'Hoàn thành'
                    )}
                </Button>
            </div>
        </div >
    );
}
