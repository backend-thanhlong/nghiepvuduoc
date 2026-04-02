import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import DashboardStats from '@/components/dashboard/DashboardStats';
import NhanLucDLSChart from '@/components/dashboard/NhanLucDLSChart';
import GiaTriThuocChart from '@/components/dashboard/GiaTriThuocChart';
import ThuocTrongNuocChart from '@/components/dashboard/ThuocTrongNuocChart';
import {
    getDashboardOverview,
    getDashboardNhanLucDLS,
    getDashboardGiaTriThuoc,
    getDashboardThuocTrongNuoc
} from '@/lib/actions/bao-cao-dashboard';

export const dynamic = 'force-dynamic';

export default async function TT25DashboardPage() {
    const session = await auth();

    // Require authentication
    if (!session?.user) {
        redirect('/dang-nhap');
    }

    // Fetch all dashboard data
    const [overviewResult, nhanLucResult, giaTriThuocResult, thuocTrongNuocResult] = await Promise.all([
        getDashboardOverview(),
        getDashboardNhanLucDLS(),
        getDashboardGiaTriThuoc(),
        getDashboardThuocTrongNuoc()
    ]);

    // Handle errors
    if ('error' in overviewResult || 'error' in nhanLucResult ||
        'error' in giaTriThuocResult || 'error' in thuocTrongNuocResult) {
        return (
            <div className="container mx-auto py-8">
                <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-700">
                            <AlertCircle className="h-5 w-5" />
                            Lỗi tải dữ liệu
                        </CardTitle>
                        <CardDescription className="text-red-600">
                            Không thể tải dữ liệu dashboard. Vui lòng thử lại sau.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    const hasNhanLucData = nhanLucResult.data && nhanLucResult.data.length > 0;
    const hasGiaTriThuocData = giaTriThuocResult.data && giaTriThuocResult.data.length > 0;
    const hasThuocTrongNuocData = thuocTrongNuocResult.data && thuocTrongNuocResult.data.length > 0;

    return (
        <div className="container mx-auto py-8 space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <BarChart3 className="h-8 w-8 text-blue-600" />
                        Dashboard Báo cáo TT25
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Tổng quan và so sánh dữ liệu báo cáo của các đơn vị
                    </p>
                </div>
            </div>

            {/* Overview Statistics */}
            <DashboardStats
                totalUnits={overviewResult.totalUnits}
                unitsSubmitted={overviewResult.unitsSubmitted}
                approvedReports={overviewResult.approvedReports}
            />

            {/* Divider */}
            <div className="border-t border-gray-200 pt-8">
                <div className="flex items-center gap-2 mb-6">
                    <TrendingUp className="h-5 w-5 text-gray-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Phân tích chi tiết</h2>
                </div>
            </div>

            {/* Section 1: DLS Workforce */}
            <section id="nhan-luc-dls">
                <div className="mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">1. Tình hình nhân lực DLS</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Phân tích nhân lực dược lâm sàng theo trình độ và chứng chỉ
                    </p>
                </div>
                {hasNhanLucData ? (
                    <NhanLucDLSChart
                        data={nhanLucResult.data}
                        totals={nhanLucResult.totals}
                    />
                ) : (
                    <Card className="border-yellow-200 bg-yellow-50">
                        <CardContent className="py-8">
                            <p className="text-center text-yellow-700">
                                Chưa có dữ liệu báo cáo nhân lực DLS được duyệt
                            </p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/* Section 2: Medicine Value */}
            <section id="gia-tri-thuoc" className="pt-8">
                <div className="mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">2. Giá trị thuốc đã sử dụng</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Phân tích giá trị thuốc theo loại và nguồn kinh phí
                    </p>
                </div>
                {hasGiaTriThuocData ? (
                    <GiaTriThuocChart
                        data={giaTriThuocResult.data}
                        totals={giaTriThuocResult.totals}
                    />
                ) : (
                    <Card className="border-yellow-200 bg-yellow-50">
                        <CardContent className="py-8">
                            <p className="text-center text-yellow-700">
                                Chưa có dữ liệu báo cáo giá trị thuốc được duyệt
                            </p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/* Section 3: Domestic Medicine */}
            <section id="thuoc-trong-nuoc" className="pt-8">
                <div className="mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">3. Tình hình sử dụng thuốc trong nước</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        Phân tích tỷ lệ sử dụng thuốc trong nước so với tổng số
                    </p>
                </div>
                {hasThuocTrongNuocData ? (
                    <ThuocTrongNuocChart
                        data={thuocTrongNuocResult.data}
                        totals={thuocTrongNuocResult.totals}
                    />
                ) : (
                    <Card className="border-yellow-200 bg-yellow-50">
                        <CardContent className="py-8">
                            <p className="text-center text-yellow-700">
                                Chưa có dữ liệu báo cáo thuốc trong nước được duyệt
                            </p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {/* Info Footer */}
            <Card className="bg-blue-50 border-blue-200">
                <CardContent className="py-4">
                    <p className="text-sm text-blue-800">
                        <strong>Lưu ý:</strong> Dashboard chỉ hiển thị dữ liệu từ các báo cáo đã được Admin duyệt.
                        Dữ liệu được cập nhật tự động khi có báo cáo mới được duyệt.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
