'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Trash2, Plus, Loader2, FileDown, FileUp, Upload } from 'lucide-react';
import ExcelJS from 'exceljs';
import { createBaoCaoCoSoKCB, saveThuocTonKho, completeReport } from '@/lib/actions/bao-cao-co-so-kcb';
import {
    centsToVietnameseDecimalString,
    normalizeDecimalInput,
    parseDecimalInputToCents,
} from '@/lib/utils/medical-decimal';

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

type DecimalMedicineField =
    | 'tonKhoKyTruoc'
    | 'nhapTrongKy'
    | 'tongSo'
    | 'xuatTrongKy'
    | 'haoHut'
    | 'tonKhoCuoiKy';

type BaoCaoCoSoKCBFormProps = {
    onSuccess?: () => void;
    userRole?: string;
    donViTen?: string;
};

const REPORT_PERIOD_OPTIONS = [
    { value: 'KY_1', label: 'Kỳ 1' },
    { value: 'KY_2', label: 'Kỳ 2' },
] as const;

const EXCEL_COLUMNS = [
    'STT',
    'Tên thuốc',
    'Thành phần, Nồng độ/Hàm lượng',
    'Tên dược chất gây nghiện, hướng thần, tiền chất',
    'Số đăng ký lưu hành',
    'Dạng bào chế',
    'Nồng độ/Hàm lượng',
    'Quy cách đóng gói',
    'Đơn vị tính',
    'Tồn kho kỳ trước',
    'Nhập trong kỳ',
    'Tổng số',
    'Xuất trong kỳ',
    'Hao hụt',
    'Tồn kho cuối kỳ',
] as const;

const MIN_REPORT_YEAR = 1900;
const MAX_REPORT_YEAR = 2100;

const DECIMAL_FIELD_LABELS: Array<{ field: DecimalMedicineField; label: string }> = [
    { field: 'tonKhoKyTruoc', label: 'Tồn kho kỳ trước' },
    { field: 'nhapTrongKy', label: 'Nhập trong kỳ' },
    { field: 'tongSo', label: 'Tổng số' },
    { field: 'xuatTrongKy', label: 'Xuất trong kỳ' },
    { field: 'haoHut', label: 'Hao hụt' },
    { field: 'tonKhoCuoiKy', label: 'Tồn kho cuối kỳ' },
];

let medicineRowCounter = 0;

function createEmptyRow(stt: number): MedicineRow {
    medicineRowCounter += 1;
    return {
        id: `medicine-row-${medicineRowCounter}`,
        stt,
        hoatChat: '',
        tenThuoc: '',
        tenDuocChatGayNghien: '',
        soDangKyLuuHanh: '',
        dangBaoChe: '',
        nongDoHamLuong: '',
        quyCachDongGoi: '',
        donViTinh: '',
        tonKhoKyTruoc: '0,00',
        nhapTrongKy: '0,00',
        tongSo: '0,00',
        xuatTrongKy: '0,00',
        haoHut: '0,00',
        tonKhoCuoiKy: '0,00',
    };
}

function toCellString(value: unknown) {
    if (value === null || value === undefined) return '';
    return String(value).trim();
}

function requireDecimalCents(value: unknown, fieldLabel: string) {
    const cents = parseDecimalInputToCents(value);
    if (cents === null || cents < BigInt(0)) {
        throw new Error(`${fieldLabel} không hợp lệ: "${toCellString(value)}". Vui lòng nhập số không âm, tối đa 2 chữ số thập phân.`);
    }

    return cents;
}

function recalculateMedicineRow(row: MedicineRow): MedicineRow {
    const tonKho = parseDecimalInputToCents(row.tonKhoKyTruoc) ?? BigInt(0);
    const nhap = parseDecimalInputToCents(row.nhapTrongKy) ?? BigInt(0);
    const xuat = parseDecimalInputToCents(row.xuatTrongKy) ?? BigInt(0);
    const hao = parseDecimalInputToCents(row.haoHut) ?? BigInt(0);
    const tongSo = tonKho + nhap;
    const tonKhoCuoiKy = tongSo - xuat - hao;

    return {
        ...row,
        tongSo: centsToVietnameseDecimalString(tongSo),
        tonKhoCuoiKy: centsToVietnameseDecimalString(tonKhoCuoiKy),
    };
}

function createImportedRow(source: Record<string, unknown>, index: number): MedicineRow {
    const tonKhoKyTruoc = requireDecimalCents(source['Tồn kho kỳ trước'], 'Tồn kho kỳ trước');
    const nhapTrongKy = requireDecimalCents(source['Nhập trong kỳ'], 'Nhập trong kỳ');
    const xuatTrongKy = requireDecimalCents(source['Xuất trong kỳ'], 'Xuất trong kỳ');
    const haoHut = requireDecimalCents(source['Hao hụt'], 'Hao hụt');
    const tongSo = tonKhoKyTruoc + nhapTrongKy;
    const tonKhoCuoiKy = tongSo - xuatTrongKy - haoHut;

    medicineRowCounter += 1;

    return {
        id: `medicine-row-import-${Date.now()}-${medicineRowCounter}`,
        stt: index + 1,
        tenThuoc: toCellString(source['Tên thuốc']),
        hoatChat: toCellString(source['Thành phần, Nồng độ/Hàm lượng'] || source['Hoạt chất']),
        tenDuocChatGayNghien: toCellString(source['Tên dược chất gây nghiện, hướng thần, tiền chất']),
        soDangKyLuuHanh: toCellString(source['Số đăng ký lưu hành']),
        dangBaoChe: toCellString(source['Dạng bào chế']),
        nongDoHamLuong: toCellString(source['Nồng độ/Hàm lượng']),
        quyCachDongGoi: toCellString(source['Quy cách đóng gói']),
        donViTinh: toCellString(source['Đơn vị tính']),
        tonKhoKyTruoc: centsToVietnameseDecimalString(tonKhoKyTruoc),
        nhapTrongKy: centsToVietnameseDecimalString(nhapTrongKy),
        tongSo: centsToVietnameseDecimalString(tongSo),
        xuatTrongKy: centsToVietnameseDecimalString(xuatTrongKy),
        haoHut: centsToVietnameseDecimalString(haoHut),
        tonKhoCuoiKy: centsToVietnameseDecimalString(tonKhoCuoiKy),
    };
}

function parseDateInput(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const [yearText, monthText, dayText] = value.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);

    if (year < MIN_REPORT_YEAR || year > MAX_REPORT_YEAR) {
        return null;
    }

    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return new Date(Date.UTC(year, month - 1, day, 12));
}

function getDateInputError(value: string, emptyMessage: string) {
    if (!value) return emptyMessage;
    if (!parseDateInput(value)) {
        return `Ngày không hợp lệ. Vui lòng nhập ngày từ năm ${MIN_REPORT_YEAR} đến ${MAX_REPORT_YEAR}.`;
    }
    return '';
}

function getErrorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback;
}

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

function worksheetToRows(worksheet: ExcelJS.Worksheet) {
    const headers: string[] = [];

    worksheet.getRow(1).eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        headers[columnNumber] = cell.text.trim();
    });

    const rows: Array<Record<string, unknown>> = [];
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const source: Record<string, unknown> = {};
        for (let columnNumber = 1; columnNumber < headers.length; columnNumber += 1) {
            const header = headers[columnNumber];
            if (header) {
                source[header] = row.getCell(columnNumber).text.trim();
            }
        }
        rows.push(source);
    });

    return rows;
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
        setFormData(prev => (
            prev.ngayBaoCao
                ? prev
                : { ...prev, ngayBaoCao: new Date().toISOString().split('T')[0] }
        ));
    }, []);

    const [errors, setErrors] = useState<Record<string, string>>({});

    // Step 2 data
    const [medicineRows, setMedicineRows] = useState<MedicineRow[]>([createEmptyRow(1)]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [excelDialogOpen, setExcelDialogOpen] = useState(false);
    const [excelFile, setExcelFile] = useState<File | null>(null);
    const [excelImportMessage, setExcelImportMessage] = useState('');
    const [excelImportError, setExcelImportError] = useState('');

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

                if (field === 'tonKhoKyTruoc' || field === 'nhapTrongKy' || field === 'xuatTrongKy' || field === 'haoHut') {
                    return recalculateMedicineRow(updatedRow);
                }

                return updatedRow;
            }
            return row;
        });
        setMedicineRows(newRows);
    };

    const normalizeRowDecimalField = (id: string, field: DecimalMedicineField) => {
        setMedicineRows((currentRows) => currentRows.map((row) => {
            if (row.id !== id) return row;

            const cents = parseDecimalInputToCents(row[field]);
            if (cents === null) return row;

            return recalculateMedicineRow({
                ...row,
                [field]: centsToVietnameseDecimalString(cents),
            });
        }));
    };

    const downloadExcelTemplate = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('DuLieuThuoc');
        const columnWidths = [6, 24, 28, 42, 22, 18, 20, 22, 14, 18, 16, 14, 16, 12, 18];

        worksheet.columns = EXCEL_COLUMNS.map((column, index) => ({
            header: column,
            key: column,
            width: columnWidths[index],
        }));

        const guideSheet = workbook.addWorksheet('HuongDan');
        guideSheet.addRows([
            ['Hướng dẫn nhập dữ liệu'],
            ['1. Nhập dữ liệu thuốc tại sheet "DuLieuThuoc".'],
            ['2. Không đổi tên cột ở dòng đầu tiên.'],
            ['3. Các cột Tổng số và Tồn kho cuối kỳ sẽ được hệ thống tự tính lại khi import.'],
            ['4. Khi import, dữ liệu thuốc đang có trên form sẽ được thay thế toàn bộ.'],
        ]);
        guideSheet.getColumn(1).width = 90;

        await downloadWorkbook(workbook, 'Mau_Thuoc_Ton_Kho_KSDB_CoSoKCB.xlsx');
    };

    const handleImportExcel = async () => {
        setExcelImportError('');
        setExcelImportMessage('');

        if (!excelFile) {
            setExcelImportError('Vui lòng chọn file Excel cần import.');
            return;
        }

        try {
            const buffer = await excelFile.arrayBuffer();
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(buffer);
            const worksheet = workbook.getWorksheet('DuLieuThuoc') ?? workbook.worksheets[0];

            if (!worksheet) {
                throw new Error('Không tìm thấy sheet dữ liệu trong file Excel.');
            }

            const rows = worksheetToRows(worksheet);

            if (rows.length === 0) {
                throw new Error('File Excel chưa có dòng dữ liệu thuốc.');
            }

            const firstRow = rows[0];
            const hasCompositionColumn =
                'Thành phần, Nồng độ/Hàm lượng' in firstRow || 'Hoạt chất' in firstRow;
            const missingColumns = EXCEL_COLUMNS.filter((column) => {
                if (column === 'Thành phần, Nồng độ/Hàm lượng') {
                    return !hasCompositionColumn;
                }

                return !(column in firstRow);
            });
            if (missingColumns.length > 0) {
                throw new Error(`File Excel thiếu cột: ${missingColumns.join(', ')}`);
            }

            const importColumns = [...EXCEL_COLUMNS, 'Hoạt chất'];
            const importedRows = rows
                .filter((row) => importColumns.some((column) => toCellString(row[column]) !== ''))
                .map((row, index) => createImportedRow(row, index));

            if (importedRows.length === 0) {
                throw new Error('File Excel không có dòng dữ liệu hợp lệ.');
            }

            const emptyRequiredRows = importedRows
                .filter((row) => !row.hoatChat && !row.tenThuoc)
                .map((row) => row.stt);
            if (emptyRequiredRows.length > 0) {
                throw new Error(`Các dòng ${emptyRequiredRows.join(', ')} cần có ít nhất Tên thuốc hoặc Thành phần, Nồng độ/Hàm lượng.`);
            }

            setMedicineRows(importedRows);
            setErrors((currentErrors) => ({ ...currentErrors, medicine: '' }));
            setExcelImportMessage(`Đã import ${importedRows.length} dòng dữ liệu. Dữ liệu thuốc cũ trên form đã được thay thế.`);
        } catch (error: unknown) {
            setExcelImportError(getErrorMessage(error, 'Không thể import file Excel.'));
        }
    };

    // Validation
    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!REPORT_PERIOD_OPTIONS.some((option) => option.value === formData.kyBaoCao)) {
            newErrors.kyBaoCao = 'Kỳ báo cáo không hợp lệ';
        }
        const tuNgayError = getDateInputError(formData.tuNgay, 'Vui lòng chọn ngày bắt đầu');
        const denNgayError = getDateInputError(formData.denNgay, 'Vui lòng chọn ngày kết thúc');
        const ngayBaoCaoError = getDateInputError(formData.ngayBaoCao, 'Vui lòng chọn ngày báo cáo');

        if (tuNgayError) newErrors.tuNgay = tuNgayError;
        if (denNgayError) newErrors.denNgay = denNgayError;
        if (!formData.tenCoSo) newErrors.tenCoSo = 'Vui lòng nhập tên cơ sở';
        if (ngayBaoCaoError) newErrors.ngayBaoCao = ngayBaoCaoError;

        // Validate date range
        const tuNgay = parseDateInput(formData.tuNgay);
        const denNgay = parseDateInput(formData.denNgay);
        if (tuNgay && denNgay) {
            if (tuNgay > denNgay) {
                newErrors.denNgay = 'Ngày kết thúc phải sau ngày bắt đầu';
            }
        }

        // Validate medicine data
        const hasData = medicineRows.some((row) => row.hoatChat || row.tenThuoc);
        if (!hasData) {
            newErrors.medicine = 'Vui lòng nhập ít nhất một dòng dữ liệu thuốc';
        }

        const invalidDecimal = medicineRows
            .filter((row) => row.hoatChat || row.tenThuoc)
            .flatMap((row) => DECIMAL_FIELD_LABELS
                .filter(({ field }) => {
                    const cents = parseDecimalInputToCents(row[field]);
                    return cents === null || (field !== 'tonKhoCuoiKy' && cents < BigInt(0));
                })
                .map(({ label }) => `dòng ${row.stt} - ${label}`));
        if (invalidDecimal.length > 0) {
            newErrors.medicine = `Giá trị số không hợp lệ tại ${invalidDecimal.join(', ')}. Vui lòng nhập số không âm, tối đa 2 chữ số thập phân.`;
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
            const tuNgay = parseDateInput(formData.tuNgay);
            const denNgay = parseDateInput(formData.denNgay);
            const ngayBaoCao = parseDateInput(formData.ngayBaoCao);

            if (!tuNgay || !denNgay || !ngayBaoCao) {
                throw new Error('Ngày báo cáo không hợp lệ. Vui lòng kiểm tra lại.');
            }

            const createResult = await createBaoCaoCoSoKCB({
                kyBaoCao: formData.kyBaoCao,
                tuNgay,
                denNgay,
                tenCoSo: formData.tenCoSo,
                soVanBan: '', // Removed field
                daiDienDonVi: '', // Removed field
                ngayBaoCao,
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
                    tonKhoKyTruoc: normalizeDecimalInput(row.tonKhoKyTruoc, 'Tồn kho kỳ trước'),
                    nhapTrongKy: normalizeDecimalInput(row.nhapTrongKy, 'Nhập trong kỳ'),
                    tongSo: normalizeDecimalInput(row.tongSo, 'Tổng số'),
                    xuatTrongKy: normalizeDecimalInput(row.xuatTrongKy, 'Xuất trong kỳ'),
                    haoHut: normalizeDecimalInput(row.haoHut, 'Hao hụt'),
                    tonKhoCuoiKy: normalizeDecimalInput(row.tonKhoCuoiKy, 'Tồn kho cuối kỳ'),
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
        } catch (error: unknown) {
            console.error('Error completing report:', error);
            alert(getErrorMessage(error, 'Đã xảy ra lỗi khi hoàn thành báo cáo'));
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
                            className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${errors.kyBaoCao ? 'border-red-500' : 'border-input'}`}
                        >
                            {REPORT_PERIOD_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        {errors.kyBaoCao && <p className="text-sm text-red-500">{errors.kyBaoCao}</p>}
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
                    <div className="flex flex-col sm:flex-row gap-2">
                        <Button
                            onClick={() => {
                                setExcelImportError('');
                                setExcelImportMessage('');
                                setExcelDialogOpen(true);
                            }}
                            variant="outline"
                            className="flex items-center gap-2 touch-target"
                        >
                            <FileUp className="h-4 w-4" />
                            Thêm dữ liệu Excel
                        </Button>
                        <Button onClick={addRow} variant="outline" className="flex items-center gap-2 touch-target">
                            <Plus className="h-4 w-4" />
                            Thêm dòng
                        </Button>
                    </div>
                </div>

                {errors.medicine && (
                    <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{errors.medicine}</p>
                )}

                <div className="overflow-x-auto border rounded-lg table-scroll bg-white">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">STT</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Tên thuốc</th>
                                <th className="px-3 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Thành phần, Nồng độ/Hàm lượng</th>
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
                                            type="text"
                                            inputMode="decimal"
                                            value={row.tonKhoKyTruoc}
                                            onChange={(e) => updateRow(row.id, 'tonKhoKyTruoc', e.target.value)}
                                            onBlur={() => normalizeRowDecimalField(row.id, 'tonKhoKyTruoc')}
                                            className="min-w-[100px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.nhapTrongKy}
                                            onChange={(e) => updateRow(row.id, 'nhapTrongKy', e.target.value)}
                                            onBlur={() => normalizeRowDecimalField(row.id, 'nhapTrongKy')}
                                            className="min-w-[100px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.tongSo}
                                            readOnly
                                            className="min-w-[100px] bg-gray-50"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.xuatTrongKy}
                                            onChange={(e) => updateRow(row.id, 'xuatTrongKy', e.target.value)}
                                            onBlur={() => normalizeRowDecimalField(row.id, 'xuatTrongKy')}
                                            className="min-w-[100px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.haoHut}
                                            onChange={(e) => updateRow(row.id, 'haoHut', e.target.value)}
                                            onBlur={() => normalizeRowDecimalField(row.id, 'haoHut')}
                                            className="min-w-[100px]"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <Input
                                            type="text"
                                            inputMode="decimal"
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

            <Dialog open={excelDialogOpen} onOpenChange={setExcelDialogOpen}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Thêm dữ liệu Excel</DialogTitle>
                        <DialogDescription>
                            Tải file mẫu, điền dữ liệu thuốc tồn kho, sau đó import lại vào bảng. Dữ liệu thuốc hiện có trên form sẽ được thay thế toàn bộ.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                            <div className="flex items-start gap-3">
                                <FileDown className="mt-1 h-5 w-5 text-blue-700" />
                                <div>
                                    <h3 className="font-semibold text-blue-950">Tải file mẫu</h3>
                                    <p className="mt-1 text-sm text-blue-800">
                                        File mẫu có sẵn các cột đúng định dạng để nhập dữ liệu thuốc tồn kho.
                                    </p>
                                    <Button
                                        type="button"
                                        onClick={downloadExcelTemplate}
                                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                                    >
                                        <FileDown className="h-4 w-4" />
                                        Tải file mẫu Excel
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                            <div className="flex items-start gap-3">
                                <Upload className="mt-1 h-5 w-5 text-green-700" />
                                <div className="w-full">
                                    <h3 className="font-semibold text-green-950">Import dữ liệu</h3>
                                    <p className="mt-1 text-sm text-green-800">
                                        Chọn file Excel đã điền dữ liệu, sau đó bấm Import để đưa dữ liệu vào bảng.
                                    </p>
                                    <Input
                                        type="file"
                                        accept=".xlsx"
                                        className="mt-4 bg-white"
                                        onChange={(event) => {
                                            setExcelImportError('');
                                            setExcelImportMessage('');
                                            setExcelFile(event.target.files?.[0] ?? null);
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleImportExcel}
                                        disabled={!excelFile}
                                        className="mt-4 bg-green-600 hover:bg-green-700"
                                    >
                                        <FileUp className="h-4 w-4" />
                                        Import dữ liệu
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {excelImportError && (
                        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {excelImportError}
                        </div>
                    )}
                    {excelImportMessage && (
                        <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                            {excelImportMessage}
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setExcelDialogOpen(false)}>
                            Đóng
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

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
