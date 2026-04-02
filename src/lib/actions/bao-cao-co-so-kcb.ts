'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { uploadFileToMinio } from '@/lib/minio-client';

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
    tonKhoKyTruoc: bigint;
    nhapTrongKy: bigint;
    tongSo: bigint;
    xuatTrongKy: bigint;
    haoHut: bigint;
    tonKhoCuoiKy: bigint;
};

/**
 * Create a new medical facility report with Step 1 data
 */
export async function createBaoCaoCoSoKCB(data: {
    kyBaoCao: string;
    tuNgay: Date;
    denNgay: Date;
    tenCoSo: string;
    soVanBan: string;
    daiDienDonVi: string;
    ngayBaoCao: Date;
}) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập hoặc không có đơn vị.' };
        }

        const baoCao = await prisma.baoCaoCoSoKCB.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao: data.kyBaoCao,
                tuNgay: new Date(data.tuNgay),
                denNgay: new Date(data.denNgay),
                tenCoSo: data.tenCoSo,
                soVanBan: data.soVanBan,
                daiDienDonVi: data.daiDienDonVi,
                ngayBaoCao: new Date(data.ngayBaoCao),
                signed: false,
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, data: baoCao, message: 'Tạo báo cáo thành công!' };
    } catch (error) {
        console.error('Error creating BaoCaoCoSoKCB:', error);
        return { success: false, message: 'Lỗi khi tạo báo cáo.' };
    }
}

/**
 * Update Step 1 data
 */
export async function updateBaoCaoStep1(
    baoCaoId: string,
    data: {
        kyBaoCao: string;
        tuNgay: Date;
        denNgay: Date;
        tenCoSo: string;
        soVanBan: string;
        daiDienDonVi: string;
        ngayBaoCao: Date;
    }
) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        const baoCao = await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                kyBaoCao: data.kyBaoCao,
                tuNgay: new Date(data.tuNgay),
                denNgay: new Date(data.denNgay),
                tenCoSo: data.tenCoSo,
                soVanBan: data.soVanBan,
                daiDienDonVi: data.daiDienDonVi,
                ngayBaoCao: new Date(data.ngayBaoCao),
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, data: baoCao, message: 'Cập nhật thành công!' };
    } catch (error) {
        console.error('Error updating BaoCaoCoSoKCB:', error);
        return { success: false, message: 'Lỗi khi cập nhật báo cáo.' };
    }
}

/**
 * Save medicine inventory data (Step 2)
 */
export async function saveThuocTonKho(baoCaoId: string, items: Omit<MedicineInventoryItem, 'id' | 'baoCaoId' | 'createdAt' | 'updatedAt'>[]) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        // Delete existing items for this report
        await prisma.thuocTonKho.deleteMany({
            where: { baoCaoId },
        });

        // Create new items
        await prisma.thuocTonKho.createMany({
            data: items.map((item) => ({
                ...item,
                baoCaoId,
            })),
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, message: 'Lưu dữ liệu thuốc thành công!' };
    } catch (error) {
        console.error('Error saving ThuocTonKho:', error);
        return { success: false, message: 'Lỗi khi lưu dữ liệu thuốc.' };
    }
}

/**
 * Upload PDF to MinIO and update report
 */
export async function uploadReportPDF(baoCaoId: string, pdfBase64: string, fileName: string) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        // Convert base64 to buffer
        const pdfBuffer = Buffer.from(pdfBase64, 'base64');

        // Upload to MinIO
        const uploadResult = await uploadFileToMinio(fileName, pdfBuffer, 'application/pdf');

        if (!uploadResult.success) {
            return { success: false, message: 'Lỗi khi tải PDF lên MinIO.' };
        }

        // Update report with PDF URL
        await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                pdfUrl: uploadResult.url,
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, url: uploadResult.url, message: 'Tải PDF lên thành công!' };
    } catch (error) {
        console.error('Error uploading PDF:', error);
        return { success: false, message: 'Lỗi khi tải PDF lên.' };
    }
}

/**
 * Complete report (save as DRAFT - user can see, admin cannot)
 */
export async function completeReport(baoCaoId: string, nguoiKy: string) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        const baoCao = await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                nguoiKy,
                signed: true,
                trangThai: 'DRAFT', // Only save as draft, admin won't see it
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, data: baoCao, message: 'Hoàn thành báo cáo! Bạn có thể nộp báo cáo sau.' };
    } catch (error) {
        console.error('Error completing report:', error);
        return { success: false, message: 'Lỗi khi hoàn thành báo cáo.' };
    }
}

/**
 * Submit report to admin (change status to SUBMITTED)
 */
/**
 * Submit report with signed PDF file (users uploads file)
 */
export async function submitSignedReport(formData: FormData) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        const baoCaoId = formData.get('baoCaoId') as string;
        const file = formData.get('file') as File;

        if (!baoCaoId) {
            return { success: false, message: 'Thiếu ID báo cáo.' };
        }

        if (!file) {
            return { success: false, message: 'Vui lòng chọn tệp đính kèm.' };
        }

        // Validate file type
        if (file.type !== 'application/pdf') {
            return { success: false, message: 'Chỉ chấp nhận định dạng PDF.' };
        }

        // Check if report exists
        const existingReport = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!existingReport) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Upload to MinIO
        const fileName = `signed_report_${baoCaoId}_${Date.now()}.pdf`;
        const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

        if (!uploadResult.success) {
            return { success: false, message: 'Lỗi khi tải tệp lên server.' };
        }

        // Update report
        const baoCao = await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                trangThai: 'SUBMITTED',
                pdfUrl: uploadResult.url,
                signed: true, // Ensure signed is true if they upload a signed file
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, data: baoCao, message: 'Đã nộp báo cáo thành công!' };

    } catch (error) {
        console.error('Error submitting signed report:', error);
        return { success: false, message: 'Lỗi khi nộp báo cáo.' };
    }
}

/**
 * Submit report to admin (change status to SUBMITTED)
 */
export async function submitReport(baoCaoId: string) {
    // ... existing submitReport function ...

    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        // Check if report exists and is signed
        const existingReport = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!existingReport) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        if (!existingReport.signed) {
            return { success: false, message: 'Vui lòng hoàn thành báo cáo trước khi nộp.' };
        }

        const baoCao = await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                trangThai: 'SUBMITTED', // Admin can now see this report
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, data: baoCao, message: 'Đã nộp báo cáo thành công!' };
    } catch (error) {
        console.error('Error submitting report:', error);
        return { success: false, message: 'Lỗi khi nộp báo cáo.' };
    }
}

/**
 * Get report by ID
 */
export async function getBaoCaoById(baoCaoId: string) {
    try {
        const baoCao = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
            include: {
                donVi: true,
                thuocTonKho: {
                    orderBy: { stt: 'asc' },
                },
            },
        });

        if (!baoCao) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        return { success: true, data: baoCao };
    } catch (error) {
        console.error('Error getting report:', error);
        return { success: false, message: 'Lỗi khi lấy báo cáo.' };
    }
}

/**
 * Get all reports (admin sees only SUBMITTED, user sees all their own)
 */
export async function getReportsByDonVi() {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        // Admin only sees SUBMITTED reports, User sees all their own reports
        const where = session.user.role === 'ADMIN'
            ? { trangThai: 'SUBMITTED' }
            : { donViId: session.user.donViId };

        const reports = await prisma.baoCaoCoSoKCB.findMany({
            where,
            include: {
                donVi: true,
                thuocTonKho: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return { success: true, data: reports };
    } catch (error) {
        console.error('Error getting reports:', error);
        return { success: false, message: 'Lỗi khi lấy danh sách báo cáo.' };
    }
}


/**
 * Delete report (only if not signed)
 */
export async function deleteBaoCao(baoCaoId: string) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        // Check if report exists and is not signed
        const baoCao = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!baoCao) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        if (baoCao.trangThai === 'SUBMITTED') {
            return { success: false, message: 'Không thể xóa báo cáo đã nộp.' };
        }

        // Delete report (cascade will delete ThuocTonKho items)
        await prisma.baoCaoCoSoKCB.delete({
            where: { id: baoCaoId },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, message: 'Xóa báo cáo thành công!' };
    } catch (error) {
        console.error('Error deleting report:', error);
        return { success: false, message: 'Lỗi khi xóa báo cáo.' };
    }
}

/**
 * ADMIN ONLY: Approve a submitted report
 */
export async function approveReport(baoCaoId: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, message: 'Bạn không có quyền thực hiện thao tác này.' };
        }

        // Check if report exists and is submitted
        const existingReport = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!existingReport) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        if (existingReport.trangThai !== 'SUBMITTED') {
            return { success: false, message: 'Chỉ có thể duyệt báo cáo đã nộp.' };
        }

        // Approve report
        await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null, // Clear any previous rejection reason
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, message: 'Đã duyệt báo cáo thành công!' };
    } catch (error) {
        console.error('Error approving report:', error);
        return { success: false, message: 'Lỗi khi duyệt báo cáo.' };
    }
}

/**
 * ADMIN ONLY: Reject a submitted report with reason
 */
export async function rejectReport(baoCaoId: string, lyDoTuChoi: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, message: 'Bạn không có quyền thực hiện thao tác này.' };
        }

        if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
            return { success: false, message: 'Vui lòng nhập lý do từ chối.' };
        }

        // Check if report exists and is submitted
        const existingReport = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!existingReport) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        if (existingReport.trangThai !== 'SUBMITTED') {
            return { success: false, message: 'Chỉ có thể từ chối báo cáo đã nộp.' };
        }

        // Reject report
        await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi,
                ngayDuyet: new Date(),
            },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, message: 'Đã từ chối báo cáo.' };
    } catch (error) {
        console.error('Error rejecting report:', error);
        return { success: false, message: 'Lỗi khi từ chối báo cáo.' };
    }
}

/**
 * ADMIN ONLY: Delete any report (even if submitted)
 */
export async function adminDeleteReport(baoCaoId: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, message: 'Bạn không có quyền thực hiện thao tác này.' };
        }

        // Check if report exists
        const baoCao = await prisma.baoCaoCoSoKCB.findUnique({
            where: { id: baoCaoId },
        });

        if (!baoCao) {
            return { success: false, message: 'Không tìm thấy báo cáo.' };
        }

        // Delete report (admin can delete any report)
        await prisma.baoCaoCoSoKCB.delete({
            where: { id: baoCaoId },
        });

        revalidatePath('/bao-cao/co-so-kcb');
        return { success: true, message: 'Đã xóa báo cáo thành công!' };
    } catch (error) {
        console.error('Error deleting report:', error);
        return { success: false, message: 'Lỗi khi xóa báo cáo.' };
    }
}

