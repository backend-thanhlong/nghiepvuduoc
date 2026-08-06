import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ChatLuongThuocNguyenLieuForm from '@/components/ChatLuongThuocNguyenLieuForm';

export const dynamic = 'force-dynamic';

export default async function EditBaoCaoChatLuongThuocNguyenLieuPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.donViId) {
        redirect('/dang-nhap');
    }

    const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
        where: { id },
        include: { donVi: true },
    });

    if (!report) {
        redirect('/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu');
    }

    if (report.donViId !== session.user.donViId) {
        redirect('/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu');
    }

    if (report.trangThai !== 'DRAFT') {
        redirect('/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu');
    }

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" asChild>
                    <Link href="/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Quay lại
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Chỉnh sửa báo cáo Chất lượng thuốc, nguyên liệu làm thuốc
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Cập nhật thông tin báo cáo nháp
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Thông tin báo cáo</CardTitle>
                    <CardDescription>
                        Chỉnh sửa số liệu báo cáo chất lượng thuốc, nguyên liệu làm thuốc
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ChatLuongThuocNguyenLieuForm report={report} donViTen={report.donVi?.tenDonVi} />
                </CardContent>
            </Card>
        </div>
    );
}
