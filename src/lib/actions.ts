'use server';

import { signIn, signOut, auth } from '@/auth';
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function authenticate(
    prevState: { success?: boolean; error?: string } | undefined,
    formData: FormData,
) {
    try {
        await signIn('credentials', {
            ...Object.fromEntries(formData),
            redirect: false,
        });
        return { success: true };
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case 'CredentialsSignin':
                    return { error: 'Tên đăng nhập hoặc mật khẩu không đúng.' };
                case 'CallbackRouteError':
                    return { error: 'Hệ thống đăng nhập đang lỗi kết nối dữ liệu. Vui lòng liên hệ quản trị viên.' };
                default:
                    return { error: 'Đã có lỗi xảy ra khi xử lý đăng nhập.' };
            }
        }
        throw error;
    }
}

export async function logout() {
    await signOut({ redirect: false });
    redirect('/');
}

export async function changePassword(
    prevState: { success?: boolean; error?: string } | undefined,
    formData: FormData,
) {
    try {
        // Get current user session
        const session = await auth();
        if (!session || !session.user) {
            return { error: 'Bạn cần đăng nhập để thực hiện thao tác này.' };
        }

        const currentPassword = formData.get('currentPassword') as string;
        const newPassword = formData.get('newPassword') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        // Validate inputs
        if (!currentPassword || !newPassword || !confirmPassword) {
            return { error: 'Vui lòng điền đầy đủ thông tin.' };
        }

        if (newPassword.length < 6) {
            return { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
        }

        if (newPassword !== confirmPassword) {
            return { error: 'Mật khẩu mới và xác nhận mật khẩu không khớp.' };
        }

        // Get user from database
        const user = await prisma.taiKhoan.findUnique({
            where: { id: session.user.id },
        });

        if (!user) {
            return { error: 'Không tìm thấy tài khoản.' };
        }

        // Verify current password
        const passwordsMatch = await bcrypt.compare(currentPassword, user.matKhau);
        if (!passwordsMatch) {
            return { error: 'Mật khẩu hiện tại không đúng.' };
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password in database
        await prisma.taiKhoan.update({
            where: { id: session.user.id },
            data: { matKhau: hashedPassword },
        });

        return { success: true };
    } catch (error) {
        console.error('Error changing password:', error);
        return { error: 'Đã có lỗi xảy ra khi đổi mật khẩu.' };
    }
}
