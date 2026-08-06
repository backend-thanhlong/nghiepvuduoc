'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { formatVietnameseDate } from '@/lib/utils/date-server';
import { normalizeDecimalInput } from '@/lib/utils/medical-decimal';
import ExcelJS from 'exceljs';

type ExcelExportResult =
    | { success: false; message: string }
    | { success: true; data: string; fileName: string; message: string };

type ExcelCellValue = string | number;

type ExcelColumn = {
    header: string;
    width: number;
};

function formatDateValue(date: Date | string | null | undefined) {
    if (!date) return '';
    return formatVietnameseDate(date);
}

function getKyBaoCaoLabel(kyBaoCao: string) {
    if (kyBaoCao === 'KY_1') return 'Kỳ 1';
    if (kyBaoCao === 'KY_2') return 'Kỳ 2';
    return kyBaoCao;
}

function getTrangThaiLabel(trangThai: string) {
    if (trangThai === 'DRAFT') return 'Nháp';
    if (trangThai === 'SUBMITTED') return 'Đã nộp';
    return trangThai;
}

function getTrangThaiDuyetLabel(trangThaiDuyet: string) {
    if (trangThaiDuyet === 'PENDING') return 'Chờ duyệt';
    if (trangThaiDuyet === 'APPROVED') return 'Đã duyệt';
    if (trangThaiDuyet === 'REJECTED') return 'Đã từ chối';
    return trangThaiDuyet;
}

function toExcelNumber(value: unknown) {
    return Number(normalizeDecimalInput(value));
}

async function createExcelDownload(baseName: string, workbook: ExcelJS.Workbook): Promise<Pick<Extract<ExcelExportResult, { success: true }>, 'data' | 'fileName'>> {
    const excelBuffer = await workbook.xlsx.writeBuffer();
    const base64 = Buffer.from(excelBuffer).toString('base64');

    return {
        data: base64,
        fileName: `${baseName}_${new Date().toISOString().split('T')[0]}.xlsx`,
    };
}

function createWorkbook(sheetName: string, columns: ExcelColumn[], rows: Array<Record<string, ExcelCellValue>>) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    worksheet.columns = columns.map((column) => ({
        header: column.header,
        key: column.header,
        width: column.width,
    }));
    worksheet.addRows(rows);

    return workbook;
}

/**
 * ADMIN ONLY: Export all approved medical reports to Excel
 * Returns Excel file as base64 for client-side download
 */
export async function exportApprovedMedicalReports(): Promise<ExcelExportResult> {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, message: 'Bạn không có quyền thực hiện thao tác này.' };
        }

        // Get all approved reports with medicine data and unit info
        const approvedReports = await prisma.baoCaoCoSoKCB.findMany({
            where: {
                trangThai: 'SUBMITTED',
                trangThaiDuyet: 'APPROVED',
            },
            include: {
                donVi: true,
                thuocTonKho: {
                    orderBy: { stt: 'asc' },
                },
            },
            orderBy: { ngayDuyet: 'desc' },
        });

        if (approvedReports.length === 0) {
            return { success: false, message: 'Không có báo cáo nào đã được duyệt.' };
        }

        const columns: ExcelColumn[] = [
            { header: 'STT', width: 6 },
            { header: 'Tên thuốc', width: 30 },
            { header: 'Thành phần, Nồng độ/Hàm lượng', width: 32 },
            { header: 'Tên dược chất gây nghiện, hướng dẫn, tiền chất, nồng độ/hàm lượng tương ứng', width: 40 },
            { header: 'Số đăng ký lưu hành/Số GPNK', width: 25 },
            { header: 'Dạng bào chế', width: 15 },
            { header: 'Nồng độ/Hàm lượng', width: 20 },
            { header: 'Quy cách đóng gói', width: 20 },
            { header: 'Đơn vị tính', width: 12 },
            { header: 'Tồn kho kỳ trước', width: 15 },
            { header: 'Nhập trong kỳ', width: 15 },
            { header: 'Tổng số', width: 12 },
            { header: 'Xuất trong kỳ', width: 15 },
            { header: 'Hao hụt', width: 12 },
            { header: 'Tồn kho cuối kỳ', width: 15 },
            { header: 'Tên đơn vị', width: 35 },
        ];
        const excelData: Array<Record<string, ExcelCellValue>> = [];

        // Iterate through each approved report
        for (const report of approvedReports) {
            const tenDonVi = report.donVi?.tenDonVi || 'N/A';

            // Add each medicine item as a row
            for (const thuoc of report.thuocTonKho) {
                excelData.push({
                    'STT': thuoc.stt,
                    'Tên thuốc': thuoc.tenThuoc,
                    'Thành phần, Nồng độ/Hàm lượng': thuoc.hoatChat,
                    'Tên dược chất gây nghiện, hướng dẫn, tiền chất, nồng độ/hàm lượng tương ứng': thuoc.tenDuocChatGayNghien || '',
                    'Số đăng ký lưu hành/Số GPNK': thuoc.soDangKyLuuHanh || '',
                    'Dạng bào chế': thuoc.dangBaoChe,
                    'Nồng độ/Hàm lượng': thuoc.nongDoHamLuong,
                    'Quy cách đóng gói': thuoc.quyCachDongGoi,
                    'Đơn vị tính': thuoc.donViTinh,
                    'Tồn kho kỳ trước': toExcelNumber(thuoc.tonKhoKyTruoc),
                    'Nhập trong kỳ': toExcelNumber(thuoc.nhapTrongKy),
                    'Tổng số': toExcelNumber(thuoc.tongSo),
                    'Xuất trong kỳ': toExcelNumber(thuoc.xuatTrongKy),
                    'Hao hụt': toExcelNumber(thuoc.haoHut),
                    'Tồn kho cuối kỳ': toExcelNumber(thuoc.tonKhoCuoiKy),
                    'Tên đơn vị': tenDonVi,
                });
            }
        }

        if (excelData.length === 0) {
            return { success: false, message: 'Không có dữ liệu để xuất.' };
        }

        const workbook = createWorkbook('Báo cáo đã duyệt', columns, excelData);
        const download = await createExcelDownload('Bao_cao_da_duyet', workbook);

        return {
            success: true,
            ...download,
            message: `Xuất thành công ${approvedReports.length} báo cáo với ${excelData.length} dòng dữ liệu.`,
        };
    } catch (error) {
        console.error('Error exporting approved reports to Excel:', error);
        return { success: false, message: 'Lỗi khi xuất dữ liệu ra Excel.' };
    }
}

/**
 * Export one medical report to Excel.
 * Admin can export any report; normal users can only export reports owned by their unit.
 */
export async function exportMedicalReportToExcel(reportId: string): Promise<ExcelExportResult> {
    try {
        const session = await auth();
        if (!session?.user) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        if (!reportId) {
            return { success: false, message: 'Thiếu ID báo cáo.' };
        }

        const isAdmin = session.user.role === 'ADMIN';
        if (!isAdmin && !session.user.donViId) {
            return { success: false, message: 'Bạn chưa được gán đơn vị.' };
        }

        const report = await prisma.baoCaoCoSoKCB.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: true,
                thuocTonKho: {
                    orderBy: { stt: 'asc' },
                },
            },
        });

        if (!report) {
            return { success: false, message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xuất báo cáo này.' };
        }

        if (report.thuocTonKho.length === 0) {
            return { success: false, message: 'Báo cáo chưa có dữ liệu thuốc để xuất.' };
        }

        const columns: ExcelColumn[] = [
            { header: 'Tên đơn vị', width: 35 },
            { header: 'Tên cơ sở', width: 30 },
            { header: 'Kỳ báo cáo', width: 12 },
            { header: 'Từ ngày', width: 12 },
            { header: 'Đến ngày', width: 12 },
            { header: 'Số văn bản', width: 18 },
            { header: 'Đại diện đơn vị', width: 24 },
            { header: 'Ngày báo cáo', width: 14 },
            { header: 'Người ký', width: 24 },
            { header: 'Trạng thái', width: 14 },
            { header: 'Trạng thái duyệt', width: 16 },
            { header: 'STT', width: 6 },
            { header: 'Tên thuốc', width: 30 },
            { header: 'Thành phần, Nồng độ/Hàm lượng', width: 32 },
            { header: 'Tên dược chất gây nghiện, hướng dẫn, tiền chất, nồng độ/hàm lượng tương ứng', width: 40 },
            { header: 'Số đăng ký lưu hành/Số GPNK', width: 25 },
            { header: 'Dạng bào chế', width: 15 },
            { header: 'Nồng độ/Hàm lượng', width: 20 },
            { header: 'Quy cách đóng gói', width: 20 },
            { header: 'Đơn vị tính', width: 12 },
            { header: 'Tồn kho kỳ trước', width: 15 },
            { header: 'Nhập trong kỳ', width: 15 },
            { header: 'Tổng số', width: 12 },
            { header: 'Xuất trong kỳ', width: 15 },
            { header: 'Hao hụt', width: 12 },
            { header: 'Tồn kho cuối kỳ', width: 15 },
        ];
        const excelData: Array<Record<string, ExcelCellValue>> = report.thuocTonKho.map((thuoc) => ({
            'Tên đơn vị': report.donVi?.tenDonVi || '',
            'Tên cơ sở': report.tenCoSo,
            'Kỳ báo cáo': getKyBaoCaoLabel(report.kyBaoCao),
            'Từ ngày': formatDateValue(report.tuNgay),
            'Đến ngày': formatDateValue(report.denNgay),
            'Số văn bản': report.soVanBan,
            'Đại diện đơn vị': report.daiDienDonVi,
            'Ngày báo cáo': formatDateValue(report.ngayBaoCao),
            'Người ký': report.nguoiKy || '',
            'Trạng thái': getTrangThaiLabel(report.trangThai),
            'Trạng thái duyệt': getTrangThaiDuyetLabel(report.trangThaiDuyet),
            'STT': thuoc.stt,
            'Tên thuốc': thuoc.tenThuoc,
            'Thành phần, Nồng độ/Hàm lượng': thuoc.hoatChat,
            'Tên dược chất gây nghiện, hướng dẫn, tiền chất, nồng độ/hàm lượng tương ứng': thuoc.tenDuocChatGayNghien || '',
            'Số đăng ký lưu hành/Số GPNK': thuoc.soDangKyLuuHanh || '',
            'Dạng bào chế': thuoc.dangBaoChe,
            'Nồng độ/Hàm lượng': thuoc.nongDoHamLuong,
            'Quy cách đóng gói': thuoc.quyCachDongGoi,
            'Đơn vị tính': thuoc.donViTinh,
            'Tồn kho kỳ trước': toExcelNumber(thuoc.tonKhoKyTruoc),
            'Nhập trong kỳ': toExcelNumber(thuoc.nhapTrongKy),
            'Tổng số': toExcelNumber(thuoc.tongSo),
            'Xuất trong kỳ': toExcelNumber(thuoc.xuatTrongKy),
            'Hao hụt': toExcelNumber(thuoc.haoHut),
            'Tồn kho cuối kỳ': toExcelNumber(thuoc.tonKhoCuoiKy),
        }));

        const workbook = createWorkbook('Dữ liệu báo cáo', columns, excelData);
        const download = await createExcelDownload(`Bao_cao_${report.id}`, workbook);

        return {
            success: true,
            ...download,
            message: `Xuất thành công báo cáo "${report.tenCoSo}" với ${excelData.length} dòng dữ liệu.`,
        };
    } catch (error) {
        console.error('Error exporting medical report to Excel:', error);
        return { success: false, message: 'Lỗi khi xuất báo cáo ra Excel.' };
    }
}
