'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/**
 * Get all ChucNangNhiemVu entries (public access)
 */
export async function getChucNangNhiemVu() {
    try {
        const entries = await prisma.chucNangNhiemVu.findMany({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entries };
    } catch (error) {
        console.error('Error fetching ChucNangNhiemVu:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Get the latest ChucNangNhiemVu entry (for public page)
 */
export async function getLatestChucNangNhiemVu() {
    if (!process.env.DATABASE_URL) {
        return { success: false, data: null, error: 'DATABASE_URL is not configured' };
    }

    try {
        const entry = await prisma.chucNangNhiemVu.findFirst({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entry };
    } catch (error) {
        console.error('Error fetching latest ChucNangNhiemVu:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Get ChucNangNhiemVu by ID
 */
export async function getChucNangNhiemVuById(id: string) {
    try {
        const entry = await prisma.chucNangNhiemVu.findUnique({
            where: { id },
        });

        if (!entry) {
            return { success: false, error: 'Không tìm thấy dữ liệu' };
        }

        return { success: true, data: entry };
    } catch (error) {
        console.error('Error fetching ChucNangNhiemVu by ID:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Create or update ChucNangNhiemVu (admin only)
 */
export async function createOrUpdateChucNangNhiemVu(data: {
    id?: string;
    tieuDe: string;
    noiDung: string;
}) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        if (data.id) {
            // Update existing entry
            const entry = await prisma.chucNangNhiemVu.update({
                where: { id: data.id },
                data: {
                    tieuDe: data.tieuDe,
                    noiDung: data.noiDung,
                },
            });
            revalidatePath('/gioi-thieu/chuc-nang-nhiem-vu');
            revalidatePath('/quan-tri/gioi-thieu/chuc-nang-nhiem-vu');
            return { success: true, data: entry };
        } else {
            // Create new entry
            const entry = await prisma.chucNangNhiemVu.create({
                data: {
                    tieuDe: data.tieuDe,
                    noiDung: data.noiDung,
                },
            });
            revalidatePath('/gioi-thieu/chuc-nang-nhiem-vu');
            revalidatePath('/quan-tri/gioi-thieu/chuc-nang-nhiem-vu');
            return { success: true, data: entry };
        }
    } catch (error) {
        console.error('Error creating/updating ChucNangNhiemVu:', error);
        return { success: false, error: 'Không thể lưu dữ liệu' };
    }
}

/**
 * Delete ChucNangNhiemVu (admin only)
 */
export async function deleteChucNangNhiemVu(id: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        await prisma.chucNangNhiemVu.delete({
            where: { id },
        });

        revalidatePath('/gioi-thieu/chuc-nang-nhiem-vu');
        revalidatePath('/quan-tri/gioi-thieu/chuc-nang-nhiem-vu');
        return { success: true };
    } catch (error) {
        console.error('Error deleting ChucNangNhiemVu:', error);
        return { success: false, error: 'Không thể xóa dữ liệu' };
    }
}
