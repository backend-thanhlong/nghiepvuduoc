import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

console.log('Prisma Init - DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Unset');
if (!process.env.DATABASE_URL) console.warn('Prisma Init - DATABASE_URL is missing, falling back to localhost default');


export const prisma = globalForPrisma.prisma || new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL || 'postgresql://postgres:123456@localhost:5433/webnvd_db',
        },
    },
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
