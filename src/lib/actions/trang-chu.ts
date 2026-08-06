'use server';

import { randomUUID } from 'crypto';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

type HomePageCardRecord = {
    id: string;
    tieuDe: string;
    moTa: string;
    nhanNhom: string;
    link: string;
    thuTuHienThi: number;
    createdAt: Date;
    updatedAt: Date;
};

type DbClient = Prisma.TransactionClient | typeof prisma;

const HomePageCardSchema = z.object({
    tieuDe: z.string().trim().min(1, 'Tiêu đề là bắt buộc'),
    moTa: z.string().trim().min(1, 'Mô tả là bắt buộc'),
    nhanNhom: z.string().trim().min(1, 'Nhãn nhóm là bắt buộc'),
    link: z.string().trim().min(1, 'Link là bắt buộc'),
});

const homePageCardSelect = Prisma.sql`
    SELECT
        "id",
        "tieuDe",
        "moTa",
        "nhanNhom",
        "link",
        "thuTuHienThi",
        "createdAt",
        "updatedAt"
    FROM "HomePageCard"
    ORDER BY "thuTuHienThi" ASC, "updatedAt" DESC
`;

async function requireAdmin() {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
        return null;
    }

    return session;
}

function revalidateHomePageCardPaths() {
    revalidatePath('/');
    revalidatePath('/quan-tri/trang-chu');
}

async function listHomePageCards(db: DbClient) {
    return db.$queryRaw<HomePageCardRecord[]>(homePageCardSelect);
}

async function normalizeHomePageCardOrder(tx: Prisma.TransactionClient) {
    const cards = await listHomePageCards(tx);

    for (const [index, card] of cards.entries()) {
        const nextOrder = index + 1;

        await tx.$executeRaw`
            UPDATE "HomePageCard"
            SET
                "thuTuHienThi" = ${nextOrder},
                "updatedAt" = CASE
                    WHEN "thuTuHienThi" <> ${nextOrder} THEN CURRENT_TIMESTAMP
                    ELSE "updatedAt"
                END
            WHERE "id" = ${card.id}
        `;
    }
}

export async function getHomePageCards() {
    try {
        const cards = await listHomePageCards(prisma);
        return { success: true, data: cards };
    } catch (error) {
        console.error('Error fetching homepage cards:', error);
        return { success: false, error: 'Không thể tải dữ liệu trang chủ' };
    }
}

export async function getHomePageCardsForAdmin() {
    try {
        const session = await requireAdmin();
        if (!session) {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        const cards = await listHomePageCards(prisma);
        return { success: true, data: cards };
    } catch (error) {
        console.error('Error fetching homepage cards for admin:', error);
        return { success: false, error: 'Không thể tải danh sách thẻ trang chủ' };
    }
}

export async function createHomePageCard(data: {
    tieuDe: string;
    moTa: string;
    nhanNhom: string;
    link: string;
}) {
    try {
        const session = await requireAdmin();
        if (!session) {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        const validatedFields = HomePageCardSchema.safeParse(data);
        if (!validatedFields.success) {
            return {
                success: false,
                error: validatedFields.error.issues[0]?.message || 'Dữ liệu không hợp lệ',
            };
        }

        const [maxOrderRow] = await prisma.$queryRaw<Array<{ maxOrder: number }>>`
            SELECT COALESCE(MAX("thuTuHienThi"), 0)::int AS "maxOrder"
            FROM "HomePageCard"
        `;

        const nextOrder = (maxOrderRow?.maxOrder ?? 0) + 1;
        const id = randomUUID();

        const [card] = await prisma.$queryRaw<HomePageCardRecord[]>`
            INSERT INTO "HomePageCard" (
                "id",
                "tieuDe",
                "moTa",
                "nhanNhom",
                "link",
                "thuTuHienThi",
                "createdAt",
                "updatedAt"
            )
            VALUES (
                ${id},
                ${validatedFields.data.tieuDe},
                ${validatedFields.data.moTa},
                ${validatedFields.data.nhanNhom},
                ${validatedFields.data.link},
                ${nextOrder},
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            )
            RETURNING
                "id",
                "tieuDe",
                "moTa",
                "nhanNhom",
                "link",
                "thuTuHienThi",
                "createdAt",
                "updatedAt"
        `;

        revalidateHomePageCardPaths();

        return { success: true, data: card };
    } catch (error) {
        console.error('Error creating homepage card:', error);
        return { success: false, error: 'Không thể tạo thẻ trang chủ' };
    }
}

export async function updateHomePageCard(data: {
    id: string;
    tieuDe: string;
    moTa: string;
    nhanNhom: string;
    link: string;
}) {
    try {
        const session = await requireAdmin();
        if (!session) {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        const validatedFields = HomePageCardSchema.safeParse(data);
        if (!validatedFields.success) {
            return {
                success: false,
                error: validatedFields.error.issues[0]?.message || 'Dữ liệu không hợp lệ',
            };
        }

        const [card] = await prisma.$queryRaw<HomePageCardRecord[]>`
            UPDATE "HomePageCard"
            SET
                "tieuDe" = ${validatedFields.data.tieuDe},
                "moTa" = ${validatedFields.data.moTa},
                "nhanNhom" = ${validatedFields.data.nhanNhom},
                "link" = ${validatedFields.data.link},
                "updatedAt" = CURRENT_TIMESTAMP
            WHERE "id" = ${data.id}
            RETURNING
                "id",
                "tieuDe",
                "moTa",
                "nhanNhom",
                "link",
                "thuTuHienThi",
                "createdAt",
                "updatedAt"
        `;

        if (!card) {
            return { success: false, error: 'Không tìm thấy thẻ trang chủ' };
        }

        revalidateHomePageCardPaths();

        return { success: true, data: card };
    } catch (error) {
        console.error('Error updating homepage card:', error);
        return { success: false, error: 'Không thể cập nhật thẻ trang chủ' };
    }
}

export async function deleteHomePageCard(id: string) {
    try {
        const session = await requireAdmin();
        if (!session) {
            return { success: false, error: 'Không có quyền truy cập' };
        }

        await prisma.$transaction(async (tx) => {
            const deletedCount = await tx.$executeRaw`
                DELETE FROM "HomePageCard"
                WHERE "id" = ${id}
            `;

            if (!deletedCount) {
                throw new Error('HOME_PAGE_CARD_NOT_FOUND');
            }

            await normalizeHomePageCardOrder(tx);
        });

        revalidateHomePageCardPaths();

        return { success: true };
    } catch (error) {
        if (error instanceof Error && error.message === 'HOME_PAGE_CARD_NOT_FOUND') {
            return { success: false, error: 'Không tìm thấy thẻ trang chủ' };
        }

        console.error('Error deleting homepage card:', error);
        return { success: false, error: 'Không thể xóa thẻ trang chủ' };
    }
}

async function moveHomePageCard(id: string, direction: 'up' | 'down') {
    const session = await requireAdmin();
    if (!session) {
        return { success: false, error: 'Không có quyền truy cập' };
    }

    try {
        const cards = await listHomePageCards(prisma);
        const currentIndex = cards.findIndex((card) => card.id === id);

        if (currentIndex === -1) {
            return { success: false, error: 'Không tìm thấy thẻ trang chủ' };
        }

        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (targetIndex < 0 || targetIndex >= cards.length) {
            return { success: true };
        }

        const currentCard = cards[currentIndex];
        const targetCard = cards[targetIndex];

        await prisma.$transaction(async (tx) => {
            await tx.$executeRaw`
                UPDATE "HomePageCard"
                SET
                    "thuTuHienThi" = ${targetCard.thuTuHienThi},
                    "updatedAt" = CURRENT_TIMESTAMP
                WHERE "id" = ${currentCard.id}
            `;

            await tx.$executeRaw`
                UPDATE "HomePageCard"
                SET
                    "thuTuHienThi" = ${currentCard.thuTuHienThi},
                    "updatedAt" = CURRENT_TIMESTAMP
                WHERE "id" = ${targetCard.id}
            `;
        });

        revalidateHomePageCardPaths();

        return { success: true };
    } catch (error) {
        console.error(`Error moving homepage card ${direction}:`, error);
        return { success: false, error: 'Không thể sắp xếp thẻ trang chủ' };
    }
}

export async function moveHomePageCardUp(id: string) {
    return moveHomePageCard(id, 'up');
}

export async function moveHomePageCardDown(id: string) {
    return moveHomePageCard(id, 'down');
}
