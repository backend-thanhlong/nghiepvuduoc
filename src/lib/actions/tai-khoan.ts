'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const DEFAULT_PASSWORD = '123456';

type ActionResult = {
    message: string;
    success?: boolean;
    errors?: Record<string, string[] | undefined>;
};

const TaiKhoanSchema = z.object({
    donViId: z.string().min(1, 'Vui lòng chọn đơn vị'),
});

const UpdateTenDangNhapSchema = z.object({
    id: z.string().min(1, 'Thiếu thông tin tài khoản.'),
    tenDangNhap: z
        .string()
        .trim()
        .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự.')
        .max(50, 'Tên đăng nhập không được vượt quá 50 ký tự.')
        .regex(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập chỉ được gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.'),
});

async function requireAdmin(): Promise<ActionResult | null> {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
        return { message: 'Bạn không có quyền thực hiện thao tác này.', success: false };
    }

    return null;
}

export async function createTaiKhoan(prevState: any, formData: FormData): Promise<ActionResult> {
    const authError = await requireAdmin();
    if (authError) return authError;

    const validatedFields = TaiKhoanSchema.safeParse({
        donViId: formData.get('donViId'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
        };
    }

    const { donViId } = validatedFields.data;

    try {
        const donVi = await prisma.donVi.findUnique({
            where: { id: donViId },
            select: {
                maDonVi: true,
                tenDonVi: true,
            },
        });

        if (!donVi) {
            return { message: 'Không tìm thấy đơn vị được chọn.' };
        }

        const tenDangNhap = donVi.maDonVi.trim();
        if (!tenDangNhap) {
            return { message: 'Đơn vị chưa có mã đơn vị để cấp tài khoản.' };
        }

        const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

        await prisma.taiKhoan.create({
            data: {
                tenDangNhap,
                matKhau: hashedPassword,
                donViId,
                role: 'USER', // Default role for created accounts
            },
        });
        revalidatePath('/quan-tri/tai-khoan');
        return {
            message: `Cấp tài khoản thành công cho ${donVi.tenDonVi}. Username: ${tenDangNhap}. Mật khẩu mặc định: ${DEFAULT_PASSWORD}.`,
            success: true
        };
    } catch (error: any) {
        if (error.code === 'P2002') {
            const target = error.meta?.target;
            if (target?.includes('tenDangNhap')) return { message: 'Mã đơn vị này đã được dùng làm tên đăng nhập ở tài khoản khác.' };
            if (target?.includes('donViId')) return { message: 'Đơn vị này đã có tài khoản.' };
        }
        return { message: 'Lỗi máy chủ: ' + error.message };
    }
}

export async function updateTenDangNhap(prevState: any, formData: FormData): Promise<ActionResult> {
    const authError = await requireAdmin();
    if (authError) return authError;

    const validatedFields = UpdateTenDangNhapSchema.safeParse({
        id: formData.get('id'),
        tenDangNhap: formData.get('tenDangNhap'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại tên đăng nhập.',
        };
    }

    const { id, tenDangNhap } = validatedFields.data;

    try {
        const taiKhoan = await prisma.taiKhoan.findUnique({
            where: { id },
            select: { id: true, tenDangNhap: true },
        });

        if (!taiKhoan) {
            return { message: 'Không tìm thấy tài khoản cần cập nhật.' };
        }

        if (taiKhoan.tenDangNhap === tenDangNhap) {
            return { message: 'Tên đăng nhập không thay đổi.', success: true };
        }

        const duplicatedAccount = await prisma.taiKhoan.findFirst({
            where: {
                id: { not: id },
                tenDangNhap: {
                    equals: tenDangNhap,
                    mode: 'insensitive',
                },
            },
            select: { id: true },
        });

        if (duplicatedAccount) {
            return { message: 'Tên đăng nhập này đã được sử dụng ở tài khoản khác.' };
        }

        await prisma.taiKhoan.update({
            where: { id },
            data: { tenDangNhap },
        });

        revalidatePath('/quan-tri/tai-khoan');
        return {
            message: `Đã đổi tên đăng nhập từ "${taiKhoan.tenDangNhap}" sang "${tenDangNhap}".`,
            success: true,
        };
    } catch (error: any) {
        if (error.code === 'P2002') {
            return { message: 'Tên đăng nhập này đã được sử dụng ở tài khoản khác.' };
        }

        return { message: 'Lỗi máy chủ: ' + error.message };
    }
}

export async function deleteTaiKhoan(id: string) {
    const authError = await requireAdmin();
    if (authError) return authError;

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
    const authError = await requireAdmin();
    if (authError) return authError;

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
