'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import * as XLSX from 'xlsx';

/**
 * ADMIN ONLY: Export all approved medical reports to Excel
 * Returns Excel file as base64 for client-side download
 */
export async function exportApprovedMedicalReports() {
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

        // Prepare data for Excel
        const excelData: any[] = [];

        // Iterate through each approved report
        for (const report of approvedReports) {
            const tenDonVi = report.donVi?.tenDonVi || 'N/A';

            // Add each medicine item as a row
            for (const thuoc of report.thuocTonKho as any[]) {
                excelData.push({
                    'STT': thuoc.stt,
                    'Hoạt chất': thuoc.hoatChat,
                    'Tên thuốc': thuoc.tenThuoc,
                    'Tên dược chất gây nghiện, hướng dẫn, tiền chất, nồng độ/hàm lượng tương ứng': thuoc.tenDuocChatGayNghien || '',
                    'Số đăng ký lưu hành/Số GPNK': thuoc.soDangKyLuuHanh || '',
                    'Dạng bào chế': thuoc.dangBaoChe,
                    'Nồng độ/Hàm lượng': thuoc.nongDoHamLuong,
                    'Quy cách đóng gói': thuoc.quyCachDongGoi,
                    'Đơn vị tính': thuoc.donViTinh,
                    'Tồn kho kỳ trước': Number(thuoc.tonKhoKyTruoc),
                    'Nhập trong kỳ': Number(thuoc.nhapTrongKy),
                    'Tổng số': Number(thuoc.tongSo),
                    'Xuất trong kỳ': Number(thuoc.xuatTrongKy),
                    'Hao hụt': Number(thuoc.haoHut),
                    'Tồn kho cuối kỳ': Number(thuoc.tonKhoCuoiKy),
                    'Tên đơn vị': tenDonVi,
                });
            }
        }

        if (excelData.length === 0) {
            return { success: false, message: 'Không có dữ liệu để xuất.' };
        }

        // Create workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Báo cáo đã duyệt');

        // Set column widths for better readability
        const columnWidths = [
            { wch: 6 },  // STT
            { wch: 20 }, // Hoạt chất
            { wch: 30 }, // Tên thuốc
            { wch: 40 }, // Tên dược chất gây nghiện...
            { wch: 25 }, // Số đăng ký lưu hành
            { wch: 15 }, // Dạng bào chế
            { wch: 20 }, // Nồng độ/Hàm lượng
            { wch: 20 }, // Quy cách đóng gói
            { wch: 12 }, // Đơn vị tính
            { wch: 15 }, // Tồn kho kỳ trước
            { wch: 15 }, // Nhập trong kỳ
            { wch: 12 }, // Tổng số
            { wch: 15 }, // Xuất trong kỳ
            { wch: 12 }, // Hao hụt
            { wch: 15 }, // Tồn kho cuối kỳ
            { wch: 35 }, // Tên đơn vị
        ];
        worksheet['!cols'] = columnWidths;

        // Generate Excel file buffer
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        // Convert buffer to base64 for client-side download
        const base64 = excelBuffer.toString('base64');

        return {
            success: true,
            data: base64,
            fileName: `Bao_cao_da_duyet_${new Date().toISOString().split('T')[0]}.xlsx`,
            message: `Xuất thành công ${approvedReports.length} báo cáo với ${excelData.length} dòng dữ liệu.`,
        };
    } catch (error) {
        console.error('Error exporting approved reports to Excel:', error);
        return { success: false, message: 'Lỗi khi xuất dữ liệu ra Excel.' };
    }
}
