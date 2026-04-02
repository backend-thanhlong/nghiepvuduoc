
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        const users = await prisma.taiKhoan.findMany();
        console.log('List of users:');
        users.forEach((user) => {
            console.log(`Username: ${user.tenDangNhap}, Role: ${user.role}, DonViId: ${user.donViId}`);
        });
    } catch (error) {
        console.error('Error fetching users:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
