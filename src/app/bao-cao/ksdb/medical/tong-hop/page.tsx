import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { auth } from '@/auth';
import MedicalInventorySummary from '@/components/MedicalInventorySummary';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMedicalInventorySummary } from '@/lib/actions/medical-inventory-summary';

export const dynamic = 'force-dynamic';

type MedicalInventoryTongHopPageProps = {
    searchParams?: Promise<{
        namBaoCao?: string;
        kyBaoCao?: string;
        trangThaiDuyet?: string;
        tab?: string;
    }>;
};

export default async function MedicalInventoryTongHopPage({ searchParams }: MedicalInventoryTongHopPageProps) {
    const session = await auth();
    const resolvedSearchParams = await searchParams;

    if (!session?.user) {
        redirect('/dang-nhap');
    }

    if (session.user.role !== 'ADMIN') {
        redirect('/bao-cao/ksdb/medical');
    }

    const summaryResult = await getMedicalInventorySummary({
        namBaoCao: resolvedSearchParams?.namBaoCao,
        kyBaoCao: resolvedSearchParams?.kyBaoCao,
        trangThaiDuyet: resolvedSearchParams?.trangThaiDuyet,
        tab: resolvedSearchParams?.tab,
    });

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900">
                        <BarChart3 className="h-8 w-8 text-blue-600" />
                        Tổng hợp số liệu Thuốc KSDB - Cơ sở khám, chữa bệnh
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Tổng hợp số liệu tồn kho thuốc theo đơn vị và theo Số đăng ký lưu hành.
                    </p>
                </div>
                <Button variant="outline" asChild>
                    <Link href="/bao-cao/ksdb/medical">
                        <ArrowLeft className="h-4 w-4" />
                        Danh sách báo cáo
                    </Link>
                </Button>
            </div>

            {summaryResult.success ? (
                <MedicalInventorySummary summary={summaryResult} />
            ) : (
                <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                        <CardTitle className="text-red-800">Không thể tải tổng hợp</CardTitle>
                        <CardDescription className="text-red-700">
                            {summaryResult.message}
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}
        </div>
    );
}
