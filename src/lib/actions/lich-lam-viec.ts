'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const FormSchema = z.object({
    tieuDe: z.string().min(1, 'Tiêu đề không được để trống'),
    noiDung: z.string().optional(),
    diaDiem: z.string().optional(),
    thanhPhan: z.string().optional(),
    batDau: z.string(), // ISO string from frontend
    ketThuc: z.string(), // ISO string from frontend
});

export type State = {
    errors?: {
        tieuDe?: string[];
        noiDung?: string[];
        diaDiem?: string[];
        thanhPhan?: string[];
        batDau?: string[];
        ketThuc?: string[];
    };
    message?: string | null;
    success?: boolean;
};

export async function createLichLamViec(prevState: State, formData: FormData) {
    const session = await auth();
    // @ts-ignore
    const isAuthorized = session?.user && (session.user.loaiDonVi === "Phòng Nghiệp vụ Dược");

    if (!isAuthorized) {
        return {
            message: 'Chỉ tài khoản thuộc Phòng Nghiệp vụ Dược mới có thể tạo lịch.',
            success: false
        };
    }

    const validatedFields = FormSchema.safeParse({
        tieuDe: formData.get('tieuDe'),
        noiDung: formData.get('noiDung'),
        diaDiem: formData.get('diaDiem'),
        thanhPhan: formData.get('thanhPhan'),
        batDau: formData.get('batDau'),
        ketThuc: formData.get('ketThuc'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
            success: false,
        };
    }

    const { tieuDe, noiDung, diaDiem, thanhPhan, batDau, ketThuc } = validatedFields.data;

    try {
        await prisma.lichLamViec.create({
            data: {
                tieuDe,
                noiDung,
                diaDiem,
                thanhPhan,
                batDau: new Date(batDau),
                ketThuc: new Date(ketThuc),
                donViId: session.user.donViId as string,
            },
        });
    } catch (error) {
        console.error('Database Error:', error);
        return {
            message: 'Lỗi khi tạo lịch làm việc.',
            success: false,
        };
    }

    revalidatePath('/lich-lam-viec');
    return {
        message: 'Tạo lịch làm việc thành công!',
        success: true,
    };
}

export async function updateLichLamViec(id: string, prevState: State, formData: FormData) {
    const session = await auth();
    // @ts-ignore
    const isAuthorized = session?.user && (session.user.loaiDonVi === "Phòng Nghiệp vụ Dược" || session.user.role === 'ADMIN');

    if (!isAuthorized) {
        return {
            message: 'Không có quyền thực hiện hành động này.',
            success: false
        };
    }

    const validatedFields = FormSchema.safeParse({
        tieuDe: formData.get('tieuDe'),
        noiDung: formData.get('noiDung'),
        diaDiem: formData.get('diaDiem'),
        thanhPhan: formData.get('thanhPhan'),
        batDau: formData.get('batDau'),
        ketThuc: formData.get('ketThuc'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Vui lòng kiểm tra lại thông tin.',
            success: false,
        };
    }

    const { tieuDe, noiDung, diaDiem, thanhPhan, batDau, ketThuc } = validatedFields.data;

    try {
        await prisma.lichLamViec.update({
            where: { id },
            data: {
                tieuDe,
                noiDung,
                diaDiem,
                thanhPhan,
                batDau: new Date(batDau),
                ketThuc: new Date(ketThuc),
            },
        });
    } catch (error) {
        console.error('Database Error:', error);
        return {
            message: 'Lỗi khi cập nhật lịch làm việc.',
            success: false,
        };
    }

    revalidatePath('/lich-lam-viec');
    return {
        message: 'Cập nhật lịch làm việc thành công!',
        success: true,
    };
}

export async function deleteLichLamViec(id: string) {
    const session = await auth();
    // @ts-ignore
    const isAuthorized = session?.user && (session.user.loaiDonVi === "Phòng Nghiệp vụ Dược" || session.user.role === 'ADMIN');

    if (!isAuthorized) {
        throw new Error('Unauthorized');
    }

    try {
        await prisma.lichLamViec.delete({
            where: { id },
        });
        revalidatePath('/lich-lam-viec');
    } catch (error) {
        console.error('Database Error:', error);
        throw new Error('Failed to delete schedule.');
    }
}

export async function getLichLamViec(startDate: Date, endDate: Date, donViId?: string) {
    const session = await auth();
    // @ts-ignore
    const isAuthorized = session?.user && (session.user.loaiDonVi === "Phòng Nghiệp vụ Dược" || session.user.role === 'ADMIN');

    if (!isAuthorized) {
        return [];
    }

    // Build where clause
    const whereClause: any = {
        batDau: {
            gte: startDate,
        },
        ketThuc: {
            lte: endDate,
        },
    };

    // If donViId is specified (e.g., Admin filtering by specific unit), use it
    if (donViId) {
        whereClause.donViId = donViId;
    } else {
        // Otherwise, fetch all events where donVi.loaiDonVi is "Phòng Nghiệp vụ Dược"
        whereClause.donVi = {
            loaiDonVi: "Phòng Nghiệp vụ Dược"
        };
    }

    try {
        const events = await prisma.lichLamViec.findMany({
            where: whereClause,
            include: {
                donVi: true // Include creator info if needed
            },
            orderBy: {
                batDau: 'asc',
            },
        });
        return events;
    } catch (error) {
        console.error('Failed to fetch schedules:', error);
        return [];
    }
}

// Get all units of type "Phòng Nghiệp vụ Dược" for Admin filter
export async function getDonViPNVDuoc() {
    const session = await auth();
    // @ts-ignore
    if (!session?.user || session.user.role !== 'ADMIN') {
        return [];
    }

    try {
        const units = await prisma.donVi.findMany({
            where: {
                loaiDonVi: "Phòng Nghiệp vụ Dược"
            },
            select: {
                id: true,
                tenDonVi: true,
                maDonVi: true,
            },
            orderBy: {
                tenDonVi: 'asc',
            },
        });
        return units;
    } catch (error) {
        console.error('Failed to fetch units:', error);
        return [];
    }
}
