'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface NhanLucData {
    donVi: string;
    maDonVi: string;
    sauDaiHoc: number;
    daiHocDuoc: number;
    kiemNhiem: number;
    coChungChi: number;
    namBaoCao: number;
}

interface NhanLucDLSChartProps {
    data: NhanLucData[];
    totals: {
        sauDaiHoc: number;
        daiHocDuoc: number;
        kiemNhiem: number;
        coChungChi: number;
    };
}

export default function NhanLucDLSChart({ data, totals }: NhanLucDLSChartProps) {
    // Limit to top 10 units for better visualization
    const topData = data.slice(0, 10);

    return (
        <div className="space-y-6">
            {/* Qualifications Chart */}
            <Card>
                <CardHeader>
                    <CardTitle>Trình độ chuyên môn</CardTitle>
                    <CardDescription>
                        So sánh số lượng nhân lực có trình độ Sau đại học và Đại học dược ({topData.length} đơn vị)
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
                            <YAxis />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                                                <p className="font-semibold text-sm mb-2">{payload[0].payload.donVi}</p>
                                                <p className="text-xs text-blue-600">
                                                    Sau đại học: <span className="font-semibold">{payload[0].value}</span>
                                                </p>
                                                <p className="text-xs text-green-600">
                                                    Đại học dược: <span className="font-semibold">{payload[1].value}</span>
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend />
                            <Bar dataKey="sauDaiHoc" fill="#3b82f6" name="Sau đại học" />
                            <Bar dataKey="daiHocDuoc" fill="#10b981" name="Đại học dược" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-blue-50 p-3 rounded">
                            <p className="text-gray-600">Tổng Sau đại học</p>
                            <p className="text-2xl font-bold text-blue-600">{totals.sauDaiHoc}</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded">
                            <p className="text-gray-600">Tổng Đại học dược</p>
                            <p className="text-2xl font-bold text-green-600">{totals.daiHocDuoc}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Certification Chart */}
            <Card>
                <CardHeader>
                    <CardTitle>Tình trạng kiêm nhiệm và chứng chỉ</CardTitle>
                    <CardDescription>
                        So sánh số lượng nhân viên kiêm nhiệm và có chứng chỉ DLS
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
                            <YAxis />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
                                                <p className="font-semibold text-sm mb-2">{payload[0].payload.donVi}</p>
                                                <p className="text-xs text-purple-600">
                                                    Kiêm nhiệm: <span className="font-semibold">{payload[0].value}</span>
                                                </p>
                                                <p className="text-xs text-orange-600">
                                                    Có chứng chỉ: <span className="font-semibold">{payload[1].value}</span>
                                                </p>
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Legend />
                            <Bar dataKey="kiemNhiem" fill="#a855f7" name="Kiêm nhiệm" />
                            <Bar dataKey="coChungChi" fill="#f97316" name="Có chứng chỉ" />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-purple-50 p-3 rounded">
                            <p className="text-gray-600">Tổng kiêm nhiệm</p>
                            <p className="text-2xl font-bold text-purple-600">{totals.kiemNhiem}</p>
                        </div>
                        <div className="bg-orange-50 p-3 rounded">
                            <p className="text-gray-600">Tổng có chứng chỉ</p>
                            <p className="text-2xl font-bold text-orange-600">{totals.coChungChi}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
