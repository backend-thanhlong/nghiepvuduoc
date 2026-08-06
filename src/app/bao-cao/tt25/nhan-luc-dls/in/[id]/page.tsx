import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import NhanLucDLSPrintView from '@/components/NhanLucDLSPrintView';

type PrintPageProps = {
    params: Promise<{
        id: string;
    }>;
};

export default async function NhanLucDLSPrintPage({ params }: PrintPageProps) {
    const { id } = await params;
    const session = await auth();

    if (!session?.user) {
        redirect('/dang-nhap');
    }

    const isAdmin = session.user.role === 'ADMIN';
    if (!isAdmin && !session.user.donViId) {
        notFound();
    }

    const report = await prisma.baoCaoNhanLucDLS.findFirst({
        where: {
            id,
            ...(isAdmin ? {} : { donViId: session.user.donViId }),
        },
        include: {
            donVi: true,
        },
    });

    if (!report) {
        notFound();
    }

    return (
        <div className="bg-gray-100 px-4 py-6 print:bg-white print:p-0">
            <NhanLucDLSPrintView report={report} />
        </div>
    );
}
