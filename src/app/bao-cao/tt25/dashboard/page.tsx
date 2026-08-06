import { auth } from '@/auth';
import TT25DashboardShell from '@/components/dashboard/TT25DashboardShell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getTT25DashboardData } from '@/lib/actions/bao-cao-dashboard';
import type { TT25DashboardFilterInput } from '@/lib/tt25-dashboard';
import { AlertCircle } from 'lucide-react';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

type DashboardPageProps = {
    searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined) {
    return Array.isArray(value) ? value[0] : value;
}

export default async function TT25DashboardPage({ searchParams }: DashboardPageProps) {
    const session = await auth();
    if (!session?.user) redirect('/dang-nhap');

    const resolvedSearchParams = await searchParams;
    const filters: TT25DashboardFilterInput = {
        tab: firstValue(resolvedSearchParams?.tab),
        namBaoCao: firstValue(resolvedSearchParams?.namBaoCao),
        kyBaoCao: firstValue(resolvedSearchParams?.kyBaoCao),
        loaiDonVi: firstValue(resolvedSearchParams?.loaiDonVi),
        nhomTuChu: firstValue(resolvedSearchParams?.nhomTuChu),
        donViId: firstValue(resolvedSearchParams?.donViId),
    };
    const result = await getTT25DashboardData(filters);

    if ('error' in result) {
        return (
            <div className="container mx-auto py-8">
                <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-700">
                            <AlertCircle className="h-5 w-5" />
                            Không thể tải dashboard
                        </CardTitle>
                        <CardDescription className="text-red-600">
                            Dữ liệu báo cáo hiện chưa sẵn sàng. Vui lòng thử tải lại trang sau.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-sm text-red-700">{result.error}</CardContent>
                </Card>
            </div>
        );
    }

    return <TT25DashboardShell data={result} />;
}
