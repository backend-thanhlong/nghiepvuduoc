'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

const REVALIDATE_PATH = '/cong-bo-thong-tin/danh-sach-gsp';
const MINIO_FOLDER = 'cong-bo-gsp';
const ALLOWED_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// ============================================================
// GET
// ============================================================
export async function getCongBoGSP() {
    try {
        const records = await prisma.congBoGSP.findMany({
            orderBy: { createdAt: 'asc' },
        });
        return records;
    } catch (error) {
        console.error('Error fetching CongBoGSP:', error);
        return [];
    }
}

// ============================================================
// CREATE (Admin only)
// ============================================================
export async function createCongBoGSP(_prevState: any, formData: FormData) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN')
        return { message: 'Bạn không có quyền thực hiện thao tác này.', success: false };

    try {
        const tenCoSo = formData.get('tenCoSo') as string;
        const diaChi = (formData.get('diaChi') as string) || null;
        const thoiDiemThongBaoRaw = formData.get('thoiDiemThongBao') as string;
        const phamViHoatDong = (formData.get('phamViHoatDong') as string) || null;
        const ghiChu = (formData.get('ghiChu') as string) || null;

        if (!tenCoSo) return { message: 'Vui lòng nhập Tên cơ sở.', success: false };

        const thoiDiemThongBao = thoiDiemThongBaoRaw ? new Date(thoiDiemThongBaoRaw) : null;

        // Handle file upload
        const file = formData.get('file') as File | null;
        let tepDinhKem: string | null = null;
        let tenTepDinhKem: string | null = null;

        if (file && file.size > 0) {
            if (!ALLOWED_TYPES.includes(file.type))
                return { message: 'Chỉ chấp nhận file PDF, DOC, DOCX.', success: false };
            if (file.size > MAX_FILE_SIZE)
                return { message: 'Kích thước file không được vượt quá 50MB.', success: false };

            const buffer = Buffer.from(await file.arrayBuffer());
            const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
            const fileName = `${MINIO_FOLDER}/${Date.now()}_${sanitizedName}`;

            const { uploadFileToMinio } = await import('@/lib/minio-client');
            const result = await uploadFileToMinio(fileName, buffer, file.type);
            if (!result.success)
                return { message: 'Lỗi khi tải file lên server.', success: false };

            tepDinhKem = fileName;
            tenTepDinhKem = file.name;
        }

        await prisma.congBoGSP.create({
            data: { tenCoSo, diaChi, thoiDiemThongBao, phamViHoatDong, tepDinhKem, tenTepDinhKem, ghiChu },
        });

        revalidatePath(REVALIDATE_PATH);
        return { message: 'Thêm bản ghi thành công!', success: true };
    } catch (error) {
        console.error('Error creating CongBoGSP:', error);
        const msg = error instanceof Error ? error.message : String(error);
        return { message: `Lỗi khi thêm bản ghi: ${msg}`, success: false };
    }
}

// ============================================================
// UPDATE (Admin only)
// ============================================================
export async function updateCongBoGSP(id: string, formData: FormData) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN')
        return { message: 'Bạn không có quyền thực hiện thao tác này.', success: false };

    try {
        const tenCoSo = formData.get('tenCoSo') as string;
        const diaChi = (formData.get('diaChi') as string) || null;
        const thoiDiemThongBaoRaw = formData.get('thoiDiemThongBao') as string;
        const phamViHoatDong = (formData.get('phamViHoatDong') as string) || null;
        const ghiChu = (formData.get('ghiChu') as string) || null;

        if (!tenCoSo) return { message: 'Vui lòng nhập Tên cơ sở.', success: false };

        const thoiDiemThongBao = thoiDiemThongBaoRaw ? new Date(thoiDiemThongBaoRaw) : null;

        const existing = await prisma.congBoGSP.findUnique({ where: { id } });
        if (!existing) return { message: 'Không tìm thấy bản ghi.', success: false };

        // Handle optional file replacement
        const file = formData.get('file') as File | null;
        let tepDinhKem = existing.tepDinhKem;
        let tenTepDinhKem = existing.tenTepDinhKem;

        if (file && file.size > 0) {
            if (!ALLOWED_TYPES.includes(file.type))
                return { message: 'Chỉ chấp nhận file PDF, DOC, DOCX.', success: false };
            if (file.size > MAX_FILE_SIZE)
                return { message: 'Kích thước file không được vượt quá 50MB.', success: false };

            // Delete old file
            if (existing.tepDinhKem) {
                const { deleteFileFromMinio } = await import('@/lib/minio-client');
                await deleteFileFromMinio(existing.tepDinhKem);
            }

            const buffer = Buffer.from(await file.arrayBuffer());
            const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
            const fileName = `${MINIO_FOLDER}/${Date.now()}_${sanitizedName}`;

            const { uploadFileToMinio } = await import('@/lib/minio-client');
            const result = await uploadFileToMinio(fileName, buffer, file.type);
            if (!result.success)
                return { message: 'Lỗi khi tải file lên server.', success: false };

            tepDinhKem = fileName;
            tenTepDinhKem = file.name;
        }

        await prisma.congBoGSP.update({
            where: { id },
            data: { tenCoSo, diaChi, thoiDiemThongBao, phamViHoatDong, tepDinhKem, tenTepDinhKem, ghiChu },
        });

        revalidatePath(REVALIDATE_PATH);
        return { message: 'Cập nhật bản ghi thành công!', success: true };
    } catch (error) {
        console.error('Error updating CongBoGSP:', error);
        const msg = error instanceof Error ? error.message : String(error);
        return { message: `Lỗi khi cập nhật bản ghi: ${msg}`, success: false };
    }
}

// ============================================================
// DELETE (Admin only)
// ============================================================
export async function deleteCongBoGSP(id: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN')
        return { message: 'Bạn không có quyền thực hiện thao tác này.', success: false };

    try {
        const record = await prisma.congBoGSP.findUnique({ where: { id } });
        if (!record) return { message: 'Không tìm thấy bản ghi.', success: false };

        if (record.tepDinhKem) {
            const { deleteFileFromMinio } = await import('@/lib/minio-client');
            await deleteFileFromMinio(record.tepDinhKem);
        }

        await prisma.congBoGSP.delete({ where: { id } });

        revalidatePath(REVALIDATE_PATH);
        return { message: 'Xóa bản ghi thành công!', success: true };
    } catch (error) {
        console.error('Error deleting CongBoGSP:', error);
        const msg = error instanceof Error ? error.message : String(error);
        return { message: `Lỗi khi xóa bản ghi: ${msg}`, success: false };
    }
}

// ============================================================
// DOWNLOAD / VIEW (public — returns proxy URL through Next.js)
// ============================================================
export async function downloadCongBoGSP(id: string) {
    try {
        const record = await prisma.congBoGSP.findUnique({ where: { id } });
        if (!record || !record.tepDinhKem)
            return { message: 'Không tìm thấy file đính kèm.', success: false };

        // Return proxy URL served through the Next.js app (no direct MinIO access needed)
        const url = `/api/files?file=${encodeURIComponent(record.tepDinhKem)}`;
        return { success: true, url, fileName: record.tenTepDinhKem || 'document' };
    } catch (error) {
        console.error('Error getting CongBoGSP file URL:', error);
        return { message: 'Lỗi khi lấy link file. Vui lòng thử lại.', success: false };
    }
}
