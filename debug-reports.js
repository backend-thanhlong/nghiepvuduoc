const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkReports() {
    try {
        const allReports = await prisma.baoCaoCoSoKCB.findMany({
            include: {
                donVi: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        console.log('=== ALL REPORTS ===');
        console.log(`Total: ${allReports.length}`);
        allReports.forEach(r => {
            console.log(`\nID: ${r.id}`);
            console.log(`Đơn vị: ${r.donVi?.tenDonVi}`);
            console.log(`Cơ sở: ${r.tenCoSo}`);
            console.log(`Trạng thái: ${r.trangThai}`);
            console.log(`Trạng thái duyệt: ${r.trangThaiDuyet}`);
            console.log(`Created: ${r.createdAt}`);
        });

        const draftReports = allReports.filter(r => r.trangThai === 'DRAFT');
        const submittedReports = allReports.filter(r => r.trangThai === 'SUBMITTED');

        console.log(`\n=== SUMMARY ===`);
        console.log(`DRAFT: ${draftReports.length}`);
        console.log(`SUBMITTED: ${submittedReports.length}`);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkReports();
