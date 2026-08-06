'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export async function getBaoCaoQuiDinhByType(loaiBaoCao: string) {
    if (!process.env.DATABASE_URL) {
        return { success: false, data: null, error: 'DATABASE_URL is not configured' };
    }

    try {
        const baoCao = await prisma.baoCaoQuiDinh.findFirst({
            where: { loaiBaoCao },
        });
        return { success: true, data: baoCao };
    } catch (error) {
        console.error('Error fetching bao cao quy dinh:', error);
        return { success: false, error: 'Không thể tải thông tin báo cáo' };
    }
}

export async function getAllBaoCaoQuiDinh() {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized' };
        }

        const baoCaos = await prisma.baoCaoQuiDinh.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return { success: true, data: baoCaos };
    } catch (error) {
        console.error('Error fetching all bao cao quy dinh:', error);
        return { success: false, error: 'Không thể tải danh sách báo cáo' };
    }
}

export async function createBaoCaoQuiDinh(data: {
    loaiBaoCao: string;
    tieuDe: string;
    noiDung: string;
    linkBaoCao: string;
}) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized' };
        }

        const baoCao = await prisma.baoCaoQuiDinh.create({
            data,
        });

        try {
            revalidatePath('/quan-tri/bao-cao-quy-dinh');
            revalidatePath('/bao-cao/ksdb/business');
        } catch (revalidateError) {
            console.error('Error revalidating paths:', revalidateError);
        }

        return { success: true, data: baoCao };
    } catch (error) {
        console.error('Error creating bao cao quy dinh:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Không thể tạo báo cáo quy định'
        };
    }
}

export async function updateBaoCaoQuiDinh(
    id: string,
    data: {
        loaiBaoCao?: string;
        tieuDe?: string;
        noiDung?: string;
        linkBaoCao?: string;
    }
) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized' };
        }

        const baoCao = await prisma.baoCaoQuiDinh.update({
            where: { id },
            data,
        });

        revalidatePath('/quan-tri/bao-cao-quy-dinh');
        revalidatePath('/bao-cao/ksdb/business');

        return { success: true, data: baoCao };
    } catch (error) {
        console.error('Error updating bao cao quy dinh:', error);
        return { success: false, error: 'Không thể cập nhật báo cáo quy định' };
    }
}

export async function deleteBaoCaoQuiDinh(id: string) {
    try {
        const session = await auth();
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized' };
        }

        await prisma.baoCaoQuiDinh.delete({
            where: { id },
        });

        revalidatePath('/quan-tri/bao-cao-quy-dinh');
        revalidatePath('/bao-cao/ksdb/business');

        return { success: true };
    } catch (error) {
        console.error('Error deleting bao cao quy dinh:', error);
        return { success: false, error: 'Không thể xóa báo cáo quy định' };
    }
}
