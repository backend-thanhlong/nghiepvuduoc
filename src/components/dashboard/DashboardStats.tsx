import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, FileCheck, FileText, TrendingUp } from 'lucide-react';

interface DashboardStatsProps {
    totalUnits: number;
    unitsSubmitted: number;
    approvedReports: {
        nhanLuc: number;
        giaTriThuoc: number;
        thuocTrongNuoc: number;
        total: number;
    };
}

export default function DashboardStats({ totalUnits, unitsSubmitted, approvedReports }: DashboardStatsProps) {
    const submissionRate = totalUnits > 0 ? ((unitsSubmitted / totalUnits) * 100).toFixed(1) : 0;

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Units */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Tổng số đơn vị
                    </CardTitle>
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalUnits}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {unitsSubmitted} đơn vị đã nộp báo cáo
                    </p>
                </CardContent>
            </Card>

            {/* Submission Rate */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Tỷ lệ nộp báo cáo
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{submissionRate}%</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {unitsSubmitted}/{totalUnits} đơn vị
                    </p>
                </CardContent>
            </Card>

            {/* Total Approved Reports */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Báo cáo đã duyệt
                    </CardTitle>
                    <FileCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{approvedReports.total}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Tổng số báo cáo đã được duyệt
                    </p>
                </CardContent>
            </Card>

            {/* Reports by Type */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        Phân loại báo cáo
                    </CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Nhân lực DLS:</span>
                            <span className="font-medium">{approvedReports.nhanLuc}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Giá trị thuốc:</span>
                            <span className="font-medium">{approvedReports.giaTriThuoc}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Thuốc trong nước:</span>
                            <span className="font-medium">{approvedReports.thuocTrongNuoc}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
