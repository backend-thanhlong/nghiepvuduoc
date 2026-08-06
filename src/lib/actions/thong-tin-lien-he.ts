'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

/**
 * Get all ThongTinLienHe entries (public access)
 */
export async function getThongTinLienHe() {
    try {
        const entries = await prisma.thongTinLienHe.findMany({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entries };
    } catch (error) {
        console.error('Error fetching ThongTinLienHe:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Get the latest ThongTinLienHe entry (for public page)
 */
export async function getLatestThongTinLienHe() {
    if (!process.env.DATABASE_URL) {
        return { success: false, data: null, error: 'DATABASE_URL is not configured' };
    }

    try {
        const entry = await prisma.thongTinLienHe.findFirst({
            orderBy: {
                updatedAt: 'desc',
            },
        });
        return { success: true, data: entry };
    } catch (error) {
        console.error('Error fetching latest ThongTinLienHe:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Get ThongTinLienHe by ID
 */
export async function getThongTinLienHeById(id: string) {
    try {
        const entry = await prisma.thongTinLienHe.findUnique({
            where: { id },
        });

        if (!entry) {
            return { success: false, error: 'Không tìm thấy dữ liệu' };
        }

        return { success: true, data: entry };
    } catch (error) {
        console.error('Error fetching ThongTinLienHe by ID:', error);
        return { success: false, error: 'Không thể tải dữ liệu' };
    }
}

/**
 * Create or update ThongTinLienHe (admin only)
 */
export async function createOrUpdateThongTinLienHe(data: {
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
            const entry = await prisma.thongTinLienHe.update({
                where: { id: data.id },
                data: {
                    tieuDe: data.tieuDe,
                    noiDung: data.noiDung,
                },
            });
            revalidatePath('/gioi-thieu/thong-tin-lien-he');
            revalidatePath('/quan-tri/gioi-thieu/thong-tin-lien-he');
            return { success: true, data: entry };
        } else {
            // Create new entry
            const entry = await prisma.thongTinLienHe.create({
                data: {
                    tieuDe: data.tieuDe,
                    noiDung: data.noiDung,
                },
            });
            revalidatePath('/gioi-thieu/thong-tin-lien-he');
            revalidatePath('/quan-tri/gioi-thieu/thong-tin-lien-he');
            return { success: true, data: entry };
        }
    } catch (error) {
        console.error('Error creating/updating ThongTinLienHe:', error);
        return { success: false, error: 'Không thể lưu dữ liệu' };
    }
}

/**
 * Delete ThongTinLienHe (admin only)
 */
export async function deleteThongTinLienHe(id: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        await prisma.thongTinLienHe.delete({
            where: { id },
        });

        revalidatePath('/gioi-thieu/thong-tin-lien-he');
        revalidatePath('/quan-tri/gioi-thieu/thong-tin-lien-he');
        return { success: true };
    } catch (error) {
        console.error('Error deleting ThongTinLienHe:', error);
        return { success: false, error: 'Không thể xóa dữ liệu' };
    }
}
