'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface GiaTriThuocData {
    donVi: string;
    maDonVi: string;
    tongGiaTriSuDung: number;
    thuocBietDuocGoc: number;
    thuocGeneric: number;
    thuocDuocLieu: number;
    khangSinh: number;
    vacXin: number;
    sinhPham: number;
    thuocPhongXa: number;
    giaTriBHYT: number;
    giaTriVienTro: number;
    kyBaoCao: string;
}

interface GiaTriThuocChartProps {
    data: GiaTriThuocData[];
    totals: {
        tongGiaTriSuDung: number;
        thuocBietDuocGoc: number;
        thuocGeneric: number;
        thuocDuocLieu: number;
        khangSinh: number;
        vacXin: number;
        sinhPham: number;
        thuocPhongXa: number;
        giaTriBHYT: number;
        giaTriVienTro: number;
    };
}

// Helper to format currency in Vietnamese style
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
    }).format(value);
};

// Helper to format compact numbers (millions)
const formatCompact = (value: number) => {
    if (value >= 1000000000) {
        return `${(value / 1000000000).toFixed(1)}B`;
    }
    if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
    }
    return value.toString();
};

export default function GiaTriThuocChart({ data, totals }: GiaTriThuocChartProps) {
    // Limit to top 10 units by total value
    const topData = data
        .sort((a, b) => b.tongGiaTriSuDung - a.tongGiaTriSuDung)
        .slice(0, 10);

    return (
        <div className="space-y-6">
            {/* Total Value by Unit */}
            <Card>
                <CardHeader>
                    <CardTitle>Tổng giá trị thuốc đã sử dụng</CardTitle>
                    <CardDescription>
                        So sánh tổng giá trị thuốc giữa các đơn vị (Top 10)
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={topData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="maDonVi"
                                angle={-45}
                                textAnchor="end"
                                height={100}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis tickFormatter={formatCompact} />
                            <Tooltip
                                formatter={(value) => formatCurrency(value as number)}
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                                                <p className="font-semibold text-sm mb-2">{payload[0].payload.donVi}</p>
                                                <p className="text-xs text-blue-600">
                                                    Tổng giá trị: <span className="font-semibold">{formatCurrency(payload[0].value as number)}</span>
                                                </p>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    Kỳ báo cáo: {payload[0].payload.kyBaoCao === 'KY_1' ? '6 tháng' : '1 năm'}
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend />
                            <Bar dataKey="tongGiaTriSuDung" fill="#3b82f6" name="Tổng giá trị (VNĐ)" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 bg-blue-50 p-4 rounded">
                        <p className="text-gray-600 text-sm">Tổng giá trị sử dụng</p>
                        <p className="text-3xl font-bold text-blue-600">{formatCurrency(totals.tongGiaTriSuDung)}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Medicine Type Breakdown */}
            <Card>
                <CardHeader>
                    <CardTitle>Phân loại theo loại thuốc</CardTitle>
                    <CardDescription>
                        Biệt dược gốc, Generic, Dược liệu và các loại khác
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart
                            data={topData}
                            margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                            layout="horizontal"
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="maDonVi"
                                angle={-45}
                                textAnchor="end"
                                height={100}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis tickFormatter={formatCompact} />
                            <Tooltip formatter={(value) => formatCurrency(value as number)} />
                            <Legend />
                            <Bar dataKey="thuocBietDuocGoc" stackId="a" fill="#8b5cf6" name="Biệt dược gốc" />
                            <Bar dataKey="thuocGeneric" stackId="a" fill="#10b981" name="Generic" />
                            <Bar dataKey="thuocDuocLieu" stackId="a" fill="#f59e0b" name="Dược liệu" />
                            <Bar dataKey="khangSinh" stackId="a" fill="#ef4444" name="Kháng sinh" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div className="bg-purple-50 p-3 rounded">
                            <p className="text-gray-600 text-xs">Biệt dược gốc</p>
                            <p className="text-lg font-bold text-purple-600">{formatCompact(totals.thuocBietDuocGoc)}</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded">
                            <p className="text-gray-600 text-xs">Generic</p>
                            <p className="text-lg font-bold text-green-600">{formatCompact(totals.thuocGeneric)}</p>
                        </div>
                        <div className="bg-orange-50 p-3 rounded">
                            <p className="text-gray-600 text-xs">Dược liệu</p>
                            <p className="text-lg font-bold text-orange-600">{formatCompact(totals.thuocDuocLieu)}</p>
                        </div>
                        <div className="bg-red-50 p-3 rounded">
                            <p className="text-gray-600 text-xs">Kháng sinh</p>
                            <p className="text-lg font-bold text-red-600">{formatCompact(totals.khangSinh)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Insurance and Aid */}
            <Card>
                <CardHeader>
                    <CardTitle>BHYT và Viện trợ</CardTitle>
                    <CardDescription>
                        So sánh giá trị thuốc BHYT và viện trợ
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="maDonVi"
                                angle={-45}
                                textAnchor="end"
                                height={100}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis tickFormatter={formatCompact} />
                            <Tooltip formatter={(value) => formatCurrency(value as number)} />
                            <Legend />
                            <Bar dataKey="giaTriBHYT" fill="#06b6d4" name="BHYT" />
                            <Bar dataKey="giaTriVienTro" fill="#ec4899" name="Viện trợ" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-cyan-50 p-3 rounded">
                            <p className="text-gray-600">Tổng BHYT</p>
                            <p className="text-xl font-bold text-cyan-600">{formatCurrency(totals.giaTriBHYT)}</p>
                        </div>
                        <div className="bg-pink-50 p-3 rounded">
                            <p className="text-gray-600">Tổng Viện trợ</p>
                            <p className="text-xl font-bold text-pink-600">{formatCurrency(totals.giaTriVienTro)}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
