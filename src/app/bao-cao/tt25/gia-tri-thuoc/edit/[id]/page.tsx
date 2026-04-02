import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import EditBaoCaoGiaTriThuocForm from '@/components/EditBaoCaoGiaTriThuocForm';

export const dynamic = 'force-dynamic';

export default async function EditBaoCaoGiaTriThuocPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.donViId) {
        redirect('/dang-nhap');
    }

    // Get the report
    const report = await prisma.baoCaoGiaTriThuoc.findUnique({
        where: { id },
        include: {
            donVi: true,
        },
    });

    // Verify ownership and draft status
    if (!report) {
        redirect('/bao-cao/tt25/gia-tri-thuoc');
    }

    if (report.donViId !== session.user.donViId) {
        redirect('/bao-cao/tt25/gia-tri-thuoc');
    }

    if (report.trangThai !== 'DRAFT') {
        redirect('/bao-cao/tt25/gia-tri-thuoc');
    }

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Back Button and Header */}
            <div>
                <Link
                    href="/bao-cao/tt25/gia-tri-thuoc"
                    className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại danh sách
                </Link>
                <h1 className="text-3xl font-bold text-gray-900">
                    Chỉnh sửa báo cáo Giá trị thuốc đã sử dụng
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Cập nhật thông tin báo cáo nháp
                </p>
            </div>

            {/* Edit Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Thông tin báo cáo</CardTitle>
                    <CardDescription>
                        Chỉnh sửa thông tin báo cáo giá trị thuốc đã sử dụng
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EditBaoCaoGiaTriThuocForm report={report} donViTen={report.donVi?.tenDonVi} />
                </CardContent>
            </Card>
        </div>
    );
}
