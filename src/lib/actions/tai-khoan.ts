'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const TaiKhoanSchema = z.object({
    tenDangNhap: z.string().min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự'),
    matKhau: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    donViId: z.string().min(1, 'Vui lòng chọn đơn vị'),
});

export async function createTaiKhoan(prevState: any, formData: FormData) {
    const validatedFields = TaiKhoanSchema.safeParse({
        tenDangNhap: formData.get('tenDangNhap'),
        matKhau: formData.get('matKhau'),
        donViId: formData.get('donViId'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
        };
    }

    const { tenDangNhap, matKhau, donViId } = validatedFields.data;
    const hashedPassword = await bcrypt.hash(matKhau, 10);

    try {
        await prisma.taiKhoan.create({
            data: {
                tenDangNhap,
                matKhau: hashedPassword,
                donViId,
                role: 'USER', // Default role for created accounts
            },
        });
        revalidatePath('/quan-tri/tai-khoan');
        return { message: 'Tạo tài khoản thành công!', success: true };
    } catch (error: any) {
        if (error.code === 'P2002') {
            const target = error.meta?.target;
            if (target?.includes('tenDangNhap')) return { message: 'Tên đăng nhập đã tồn tại.' };
            if (target?.includes('donViId')) return { message: 'Đơn vị này đã có tài khoản.' };
        }
        return { message: 'Lỗi máy chủ: ' + error.message };
    }
}

export async function deleteTaiKhoan(id: string) {
    try {
        await prisma.taiKhoan.delete({
            where: { id },
        });
        revalidatePath('/quan-tri/tai-khoan');
        return { message: 'Xóa tài khoản thành công!', success: true };
    } catch (error) {
        return { message: 'Lỗi khi xóa tài khoản.' };
    }
}

export async function resetMatKhau(id: string) {
    try {
        const hashedPassword = await bcrypt.hash('123456', 10);
        await prisma.taiKhoan.update({
            where: { id },
            data: { matKhau: hashedPassword }
        });
        revalidatePath('/quan-tri/tai-khoan');
        return { message: 'Đã reset mật khẩu về "123456"', success: true };
    } catch (error) {
        return { message: 'Lỗi khi reset mật khẩu.' };
    }
}
