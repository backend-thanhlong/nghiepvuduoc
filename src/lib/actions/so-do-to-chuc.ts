'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { uploadFileToMinio, deleteFileFromMinio } from '@/lib/minio-client';

/**
 * Get all SoDoToChuc entries (public access)
 */
export async function getSoDoToChuc() {
    try {
        const entries = await prisma.soDoToChuc.findMany({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entries };
    } catch (error) {
        console.error('Error fetching SoDoToChuc:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Get the latest SoDoToChuc entry (for public page)
 */
export async function getLatestSoDoToChuc() {
    if (!process.env.DATABASE_URL) {
        return { success: false, data: null, error: 'DATABASE_URL is not configured' };
    }

    try {
        const entry = await prisma.soDoToChuc.findFirst({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entry };
    } catch (error) {
        console.error('Error fetching latest SoDoToChuc:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Upload SoDoToChuc image (admin only)
 */
export async function uploadSoDoToChuc(formData: FormData) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        const tieuDe = formData.get('tieuDe') as string;
        const file = formData.get('file') as File;

        if (!tieuDe || !file) {
            return { success: false, error: 'Thiếu thông tin' };
        }

        // Validate file type
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return { success: false, error: 'Chỉ hỗ trợ file ảnh (PNG, JPG, JPEG, WebP)' };
        }

        // Convert file to buffer
        const buffer = Buffer.from(await file.arrayBuffer());

        // Generate unique filename
        const timestamp = Date.now();
        const fileName = `so-do-to-chuc-${timestamp}-${file.name}`;

        // Upload to MinIO
        const uploadResult = await uploadFileToMinio(fileName, buffer, file.type);

        if (!uploadResult.success) {
            return { success: false, error: uploadResult.error };
        }

        // Save to database
        const entry = await prisma.soDoToChuc.create({
            data: {
                tieuDe,
                imageUrl: uploadResult.url!,
                fileName: fileName,
            },
        });

        revalidatePath('/gioi-thieu/so-do-to-chuc');
        revalidatePath('/quan-tri/gioi-thieu/so-do-to-chuc');
        return { success: true, data: entry };
    } catch (error) {
        console.error('Error uploading SoDoToChuc:', error);
        return { success: false, error: 'Không thể tải lên hình ảnh' };
    }
}

/**
 * Delete SoDoToChuc (admin only)
 */
export async function deleteSoDoToChuc(id: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        // Get entry to delete file from MinIO
        const entry = await prisma.soDoToChuc.findUnique({
            where: { id },
        });

        if (!entry) {
            return { success: false, error: 'Không tìm thấy dữ liệu' };
        }

        // Delete from MinIO
        await deleteFileFromMinio(entry.fileName);

        // Delete from database
        await prisma.soDoToChuc.delete({
            where: { id },
        });

        revalidatePath('/gioi-thieu/so-do-to-chuc');
        revalidatePath('/quan-tri/gioi-thieu/so-do-to-chuc');
        return { success: true };
    } catch (error) {
        console.error('Error deleting SoDoToChuc:', error);
        return { success: false, error: 'Không thể xóa dữ liệu' };
    }
}
