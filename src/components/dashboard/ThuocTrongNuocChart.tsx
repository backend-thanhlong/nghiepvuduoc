'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ThuocTrongNuocData {
    donVi: string;
    maDonVi: string;
    soLuongThuocTrungThau: number;
    soLuongThuocTrongNuocTrungThau: number;
    tyLeMathangThuocTrongNuoc: number;
    tongSoTienThuoc: number;
    tongSoTienThuocTrongNuoc: number;
    tyLeGiaTriThuocTrongNuoc: number;
    kyBaoCao: string;
}

interface ThuocTrongNuocChartProps {
    data: ThuocTrongNuocData[];
    totals: {
        soLuongThuocTrungThau: number;
        soLuongThuocTrongNuocTrungThau: number;
        tongSoTienThuoc: number;
        tongSoTienThuocTrongNuoc: number;
        tyLeMathangTrungBinh: number;
        tyLeGiaTriTrungBinh: number;
    };
}

const COLORS = ['#10b981', '#ef4444'];

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
    }).format(value);
};

export default function ThuocTrongNuocChart({ data, totals }: ThuocTrongNuocChartProps) {
    // Top 10 units by domestic medicine percentage
    const topData = data
        .sort((a, b) => b.tyLeGiaTriThuocTrongNuoc - a.tyLeGiaTriThuocTrongNuoc)
        .slice(0, 10);

    // Prepare pie chart data for overall distribution
    const pieDataQuantity = [
        { name: 'Thuốc trong nước', value: totals.soLuongThuocTrongNuocTrungThau },
        { name: 'Thuốc ngoài nước', value: totals.soLuongThuocTrungThau - totals.soLuongThuocTrongNuocTrungThau }
    ];

    const pieDataValue = [
        { name: 'Thuốc trong nước', value: totals.tongSoTienThuocTrongNuoc },
        { name: 'Thuốc ngoài nước', value: totals.tongSoTienThuoc - totals.tongSoTienThuocTrongNuoc }
    ];

    return (
        <div className="space-y-6">
            {/* Percentage by Unit - Value */}
            <Card>
                <CardHeader>
                    <CardTitle>Tỷ lệ giá trị thuốc trong nước</CardTitle>
                    <CardDescription>
                        Phần trăm giá trị thuốc trong nước trên tổng giá trị thuốc (Top 10)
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
                            <YAxis
                                domain={[0, 100]}
                                tickFormatter={(value) => `${value}%`}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const item = payload[0].payload;
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                                                <p className="font-semibold text-sm mb-2">{item.donVi}</p>
                                                <p className="text-xs text-green-600">
                                                    Tỷ lệ giá trị: <span className="font-semibold">{item.tyLeGiaTriThuocTrongNuoc.toFixed(2)}%</span>
                                                </p>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    Giá trị TN: {formatCurrency(item.tongSoTienThuocTrongNuoc)}
                                                </p>
                                                <p className="text-xs text-gray-600">
                                                    Tổng giá trị: {formatCurrency(item.tongSoTienThuoc)}
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend />
                            <Bar dataKey="tyLeGiaTriThuocTrongNuoc" fill="#10b981" name="Tỷ lệ giá trị (%)" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 bg-green-50 p-4 rounded">
                        <p className="text-gray-600 text-sm">Tỷ lệ giá trị trung bình</p>
                        <p className="text-3xl font-bold text-green-600">{totals.tyLeGiaTriTrungBinh.toFixed(2)}%</p>
                    </div>
                </CardContent>
            </Card>

            {/* Percentage by Unit - Quantity */}
            <Card>
                <CardHeader>
                    <CardTitle>Tỷ lệ mặt hàng thuốc trong nước</CardTitle>
                    <CardDescription>
                        Phần trăm số lượng mặt hàng thuốc trong nước (Top 10)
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
                            <YAxis
                                domain={[0, 100]}
                                tickFormatter={(value) => `${value}%`}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const item = payload[0].payload;
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                                                <p className="font-semibold text-sm mb-2">{item.donVi}</p>
                                                <p className="text-xs text-blue-600">
                                                    Tỷ lệ số lượng: <span className="font-semibold">{item.tyLeMathangThuocTrongNuoc.toFixed(2)}%</span>
                                                </p>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    Mặt hàng TN: {item.soLuongThuocTrongNuocTrungThau}
                                                </p>
                                                <p className="text-xs text-gray-600">
                                                    Tổng mặt hàng: {item.soLuongThuocTrungThau}
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend />
                            <Bar dataKey="tyLeMathangThuocTrongNuoc" fill="#3b82f6" name="Tỷ lệ số lượng (%)" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 bg-blue-50 p-4 rounded">
                        <p className="text-gray-600 text-sm">Tỷ lệ số lượng trung bình</p>
                        <p className="text-3xl font-bold text-blue-600">{totals.tyLeMathangTrungBinh.toFixed(2)}%</p>
                    </div>
                </CardContent>
            </Card>

            {/* Overall Distribution Pie Charts */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Quantity Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Phân bổ số lượng</CardTitle>
                        <CardDescription>Tổng quan phân bổ mặt hàng</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={pieDataQuantity}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(1)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {pieDataQuantity.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Thuốc trong nước:</span>
                                <span className="font-semibold">{totals.soLuongThuocTrongNuocTrungThau}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tổng số mặt hàng:</span>
                                <span className="font-semibold">{totals.soLuongThuocTrungThau}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Value Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Phân bổ giá trị</CardTitle>
                        <CardDescription>Tổng quan phân bổ giá trị</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={pieDataValue}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(1)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {pieDataValue.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Thuốc trong nước:</span>
                                <span className="font-semibold">{formatCurrency(totals.tongSoTienThuocTrongNuoc)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tổng giá trị:</span>
                                <span className="font-semibold">{formatCurrency(totals.tongSoTienThuoc)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
