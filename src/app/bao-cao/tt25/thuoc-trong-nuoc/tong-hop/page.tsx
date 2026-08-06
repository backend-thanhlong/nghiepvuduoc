import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { auth } from '@/auth';
import ThuocTrongNuocSummary from '@/components/ThuocTrongNuocSummary';
import ThuocTrongNuocSummaryExportButton from '@/components/ThuocTrongNuocSummaryExportButton';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getThuocTrongNuocSummary } from '@/lib/actions/thuoc-trong-nuoc-summary';

export const dynamic = 'force-dynamic';

type ThuocTrongNuocTongHopPageProps = {
    searchParams?: Promise<{
        namBaoCao?: string;
        kyBaoCao?: string;
        trangThaiDuyet?: string;
    }>;
};

export default async function ThuocTrongNuocTongHopPage({ searchParams }: ThuocTrongNuocTongHopPageProps) {
    const session = await auth();
    const resolvedSearchParams = await searchParams;

    if (!session?.user) {
        redirect('/dang-nhap');
    }

    if (session.user.role !== 'ADMIN') {
        redirect('/bao-cao/tt25/thuoc-trong-nuoc');
    }

    const summaryResult = await getThuocTrongNuocSummary({
        namBaoCao: resolvedSearchParams?.namBaoCao,
        kyBaoCao: resolvedSearchParams?.kyBaoCao,
        trangThaiDuyet: resolvedSearchParams?.trangThaiDuyet,
    });

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900">
                        <BarChart3 className="h-8 w-8 text-blue-600" />
                        Tổng hợp tình hình sử dụng thuốc trong nước
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Tổng hợp số liệu báo cáo của tất cả đơn vị theo bộ lọc.
                    </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Button variant="outline" asChild>
                        <Link href="/bao-cao/tt25/thuoc-trong-nuoc">
                            <ArrowLeft className="h-4 w-4" />
                            Danh sách báo cáo
                        </Link>
                    </Button>
                    <ThuocTrongNuocSummaryExportButton />
                </div>
            </div>

            {summaryResult.success ? (
                <ThuocTrongNuocSummary summary={summaryResult} />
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
