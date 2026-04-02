'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const DonViSchema = z.object({
    maDonVi: z.string().min(1, 'Mã đơn vị là bắt buộc'),
    tenDonVi: z.string().min(1, 'Tên đơn vị là bắt buộc'),
    nhomTuChu: z.string().optional(),
    loaiDonVi: z.string().min(1, 'Loại đơn vị là bắt buộc'),
    diaChi: z.string().optional(),
    nguoiPhuTrach: z.string().optional(),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
    dienThoai: z.string().optional(),
});

export async function createDonVi(prevState: any, formData: FormData) {
    const validatedFields = DonViSchema.safeParse({
        maDonVi: formData.get('maDonVi'),
        tenDonVi: formData.get('tenDonVi'),
        nhomTuChu: formData.get('nhomTuChu'),
        loaiDonVi: formData.get('loaiDonVi'),
        diaChi: formData.get('diaChi'),
        nguoiPhuTrach: formData.get('nguoiPhuTrach'),
        email: formData.get('email'),
        dienThoai: formData.get('dienThoai'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
        };
    }

    try {
        await prisma.donVi.create({
            data: validatedFields.data,
        });
        revalidatePath('/quan-tri/don-vi');
        return { message: 'Thêm đơn vị thành công!', success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { message: 'Mã đơn vị đã tồn tại.' };
        }
        return { message: 'Lỗi máy chủ: ' + error.message };
    }
}

export async function updateDonVi(id: string, prevState: any, formData: FormData) {
    const validatedFields = DonViSchema.safeParse({
        maDonVi: formData.get('maDonVi'),
        tenDonVi: formData.get('tenDonVi'),
        nhomTuChu: formData.get('nhomTuChu'),
        loaiDonVi: formData.get('loaiDonVi'),
        diaChi: formData.get('diaChi'),
        nguoiPhuTrach: formData.get('nguoiPhuTrach'),
        email: formData.get('email'),
        dienThoai: formData.get('dienThoai'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
        };
    }

    try {
        await prisma.donVi.update({
            where: { id },
            data: validatedFields.data,
        });
        revalidatePath('/quan-tri/don-vi');
        return { message: 'Cập nhật đơn vị thành công!', success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { message: 'Mã đơn vị đã tồn tại.' };
        }
        return { message: 'Lỗi máy chủ: ' + error.message };
    }
}

export async function deleteDonVi(id: string) {
    try {
        await prisma.donVi.delete({
            where: { id },
        });
        revalidatePath('/quan-tri/don-vi');
        return { message: 'Xóa đơn vị thành công!', success: true };
    } catch (error) {
        return { message: 'Lỗi khi xóa đơn vị.' };
    }
}
