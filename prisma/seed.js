const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL || 'postgresql://postgres:123456@localhost:5433/webnvd_db',
        },
    },
})

async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 10)

    // 1. Create Admin Unit
    const adminUnit = await prisma.donVi.upsert({
        where: { maDonVi: 'ADMIN' },
        update: {},
        create: {
            maDonVi: 'ADMIN',
            tenDonVi: 'Quản trị hệ thống',
            loaiDonVi: 'ADMIN',
            nhomTuChu: 'ADMIN',
        },
    })

    // 2. Create Admin Account
    const adminUser = await prisma.taiKhoan.upsert({
        where: { tenDangNhap: 'admin' },
        update: {},
        create: {
            tenDangNhap: 'admin',
            matKhau: hashedPassword,
            role: 'ADMIN',
            donViId: adminUnit.id,
        },
    })

    console.log({ adminUnit, adminUser })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
