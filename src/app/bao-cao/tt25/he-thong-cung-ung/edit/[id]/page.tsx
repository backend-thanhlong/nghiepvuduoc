import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import EditBaoCaoHeThongCungUngForm from '@/components/EditBaoCaoHeThongCungUngForm';

export default async function EditBaoCaoHeThongCungUngPage({ params }: { params: { id: string } }) {
    const session = await auth();

    if (!session?.user?.donViId) {
        redirect('/dang-nhap');
    }

    // Get the report
    const report = await prisma.baoCaoHeThongCungUng.findUnique({
        where: { id: params.id },
        include: {
            donVi: true,
        },
    });

    // Verify ownership and draft status
    if (!report) {
        redirect('/bao-cao/tt25/he-thong-cung-ung');
    }

    if (report.donViId !== session.user.donViId) {
        redirect('/bao-cao/tt25/he-thong-cung-ung');
    }

    if (report.trangThai !== 'DRAFT') {
        redirect('/bao-cao/tt25/he-thong-cung-ung');
    }

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Chỉnh sửa báo cáo Hệ thống cung ứng
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Cập nhật thông tin báo cáo của đơn vị
                    </p>
                </div>
            </div>

            {/* Edit Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Thông tin báo cáo</CardTitle>
                    <CardDescription>
                        Chỉnh sửa thông tin báo cáo hệ thống cung ứng
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EditBaoCaoHeThongCungUngForm report={report} donViTen={report.donVi?.tenDonVi} />
                </CardContent>
            </Card>
        </div>
    );
}
