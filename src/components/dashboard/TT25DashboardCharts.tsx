'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { TT25DashboardResult } from '@/lib/tt25-dashboard';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ComposedChart,
    Legend,
    Line,
    Pie,
    PieChart,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
    ZAxis,
} from 'recharts';

const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#dc2626', '#4f46e5', '#65a30d'];

function formatNumber(value: number) {
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value);
}

function formatPercent(value: number) {
    return `${formatNumber(value)}%`;
}

function formatCompactCurrency(value: number) {
    return new Intl.NumberFormat('vi-VN', {
        notation: 'compact',
        maximumFractionDigits: 2,
    }).format(value);
}

function ChartCard({ title, description, children, className = '' }: {
    title: string;
    description: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

function EmptyCharts() {
    return (
        <Card className="border-dashed bg-gray-50">
            <CardContent className="py-14 text-center text-sm text-gray-500">
                Chưa có báo cáo đã duyệt phù hợp với bộ lọc để hiển thị biểu đồ.
            </CardContent>
        </Card>
    );
}

function HorizontalChart({ children, rowCount }: { children: React.ReactNode; rowCount: number }) {
    return (
        <div className="table-scroll overflow-x-auto pb-2">
            <div style={{ minWidth: 760, height: Math.max(340, rowCount * 46) }}>
                {children}
            </div>
        </div>
    );
}

function NhanLucCharts({ data }: { data: Extract<TT25DashboardResult, { tab: 'nhan-luc-dls' }> }) {
    const rows = data.rows.filter((row) => row.reportId).sort((a, b) => (b.sauDaiHoc + b.daiHocDuoc) - (a.sauDaiHoc + a.daiHocDuoc));
    if (!rows.length) return <EmptyCharts />;
    const pieData = [
        { name: 'Sau đại học', value: data.totals.sauDaiHoc },
        { name: 'Đại học Dược', value: data.totals.daiHocDuoc },
    ];

    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Cơ cấu trình độ theo đơn vị" description="So sánh nhân lực sau đại học và đại học Dược" className="xl:col-span-2">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 24 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" tickFormatter={formatNumber} />
                            <YAxis type="category" dataKey="tenDonVi" width={190} tick={{ fontSize: 12 }} />
                            <Tooltip formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="sauDaiHoc" stackId="qualification" name="Sau đại học" fill="#2563eb" />
                            <Bar dataKey="daiHocDuoc" stackId="qualification" name="Đại học Dược" fill="#16a34a" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <ChartCard title="Kiêm nhiệm và chứng chỉ" description="Số nhân lực theo từng đơn vị">
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} margin={{ bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                            <YAxis tickFormatter={formatNumber} />
                            <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="kiemNhiem" name="Kiêm nhiệm" fill="#f59e0b" />
                            <Bar dataKey="coChungChi" name="Có chứng chỉ" fill="#7c3aed" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard title="Cơ cấu trình độ toàn hệ thống" description="Tổng hợp trên các đơn vị có dữ liệu">
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={105} paddingAngle={3} label={({ name, percent }) => `${name}: ${formatPercent((percent || 0) * 100)}`}>
                                {pieData.map((entry, index) => <Cell key={entry.name} fill={COLORS[index]} />)}
                            </Pie>
                            <Tooltip formatter={(value) => formatNumber(Number(value))} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
        </div>
    );
}

function GiaTriThuocCharts({ data }: { data: Extract<TT25DashboardResult, { tab: 'gia-tri-thuoc' }> }) {
    const rows = data.rows.filter((row) => row.reportId).sort((a, b) => b.tongGiaTriSuDung - a.tongGiaTriSuDung);
    if (!rows.length) return <EmptyCharts />;
    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Xếp hạng tổng giá trị thuốc" description="Tổng giá trị thuốc đã sử dụng theo đơn vị" className="xl:col-span-2">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 42 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" tickFormatter={formatCompactCurrency} />
                            <YAxis type="category" dataKey="tenDonVi" width={190} tick={{ fontSize: 12 }} />
                            <Tooltip formatter={(value) => `${formatNumber(Number(value))} VNĐ`} />
                            <Bar dataKey="tongGiaTriSuDung" name="Tổng giá trị" fill="#2563eb" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <ChartCard title="Nhóm thuốc chính" description="Biệt dược gốc, generic và dược liệu">
                <div className="h-96 table-scroll overflow-x-auto">
                    <div style={{ minWidth: Math.max(720, rows.length * 74), height: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={rows} margin={{ bottom: 70 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                                <YAxis tickFormatter={formatCompactCurrency} />
                                <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => `${formatNumber(Number(value))} VNĐ`} />
                                <Legend />
                                <Bar dataKey="thuocBietDuocGoc" name="Biệt dược gốc" fill="#7c3aed" />
                                <Bar dataKey="thuocGeneric" name="Generic" fill="#16a34a" />
                                <Bar dataKey="thuocDuocLieu" name="Dược liệu" fill="#f59e0b" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </ChartCard>

            <ChartCard title="Các nhóm chuyên môn" description="Các chỉ tiêu được so sánh độc lập, không cộng chồng vào tổng">
                <div className="h-96 table-scroll overflow-x-auto">
                    <div style={{ minWidth: Math.max(720, rows.length * 88), height: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={rows} margin={{ bottom: 70 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                                <YAxis tickFormatter={formatCompactCurrency} />
                                <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => `${formatNumber(Number(value))} VNĐ`} />
                                <Legend />
                                <Bar dataKey="khangSinh" name="Kháng sinh" fill="#dc2626" />
                                <Bar dataKey="vacXin" name="Vắc xin" fill="#0891b2" />
                                <Bar dataKey="sinhPham" name="Sinh phẩm" fill="#4f46e5" />
                                <Bar dataKey="thuocPhongXa" name="Thuốc phóng xạ" fill="#64748b" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </ChartCard>

            <ChartCard title="Nguồn giá trị thuốc" description="Giá trị BHYT và thuốc viện trợ" className="xl:col-span-2">
                <div className="h-96 table-scroll overflow-x-auto">
                    <div style={{ minWidth: Math.max(760, rows.length * 78), height: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={rows} margin={{ bottom: 70 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                                <YAxis tickFormatter={formatCompactCurrency} />
                                <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => `${formatNumber(Number(value))} VNĐ`} />
                                <Legend />
                                <Bar dataKey="giaTriBHYT" name="BHYT" fill="#2563eb" />
                                <Bar dataKey="giaTriVienTro" name="Viện trợ" fill="#16a34a" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </ChartCard>
        </div>
    );
}

function ThuocTrongNuocCharts({ data }: { data: Extract<TT25DashboardResult, { tab: 'thuoc-trong-nuoc' }> }) {
    const rows = data.rows.filter((row) => row.reportId).sort((a, b) => b.tyLeGiaTriThuocTrongNuoc - a.tyLeGiaTriThuocTrongNuoc);
    if (!rows.length) return <EmptyCharts />;
    const scatterData = rows.map((row) => ({
        x: row.tyLeMathangThuocTrongNuoc,
        y: row.tyLeGiaTriThuocTrongNuoc,
        z: Math.max(row.tongSoTienThuoc, 1),
        name: row.tenDonVi,
        code: row.maDonVi,
    }));
    const quantityPie = [
        { name: 'Thuốc trong nước', value: data.totals.soLuongThuocTrongNuocTrungThau },
        { name: 'Thuốc khác', value: Math.max(data.totals.soLuongThuocTrungThau - data.totals.soLuongThuocTrongNuocTrungThau, 0) },
    ];
    const valuePie = [
        { name: 'Thuốc trong nước', value: data.totals.tongSoTienThuocTrongNuoc },
        { name: 'Thuốc khác', value: Math.max(data.totals.tongSoTienThuoc - data.totals.tongSoTienThuocTrongNuoc, 0) },
    ];
    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Tương quan tỷ lệ thuốc trong nước" description="Trục X: tỷ lệ mặt hàng; trục Y: tỷ lệ giá trị; kích thước: tổng giá trị" className="xl:col-span-2">
                <div className="h-[430px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ left: 16, right: 24, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" dataKey="x" name="Tỷ lệ mặt hàng" unit="%" domain={[0, 100]} />
                            <YAxis type="number" dataKey="y" name="Tỷ lệ giá trị" unit="%" domain={[0, 100]} />
                            <ZAxis type="number" dataKey="z" range={[70, 550]} />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(value, name) => name === 'z' ? `${formatNumber(Number(value))} VNĐ` : formatPercent(Number(value))} labelFormatter={(_, payload) => payload?.[0]?.payload?.name || ''} />
                            <Scatter data={scatterData} name="Đơn vị" fill="#2563eb" />
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            <ChartCard title="Xếp hạng tỷ lệ theo đơn vị" description="So sánh tỷ lệ mặt hàng và tỷ lệ giá trị">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 24 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                            <YAxis type="category" dataKey="tenDonVi" width={180} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(value) => formatPercent(Number(value))} />
                            <Legend />
                            <Bar dataKey="tyLeMathangThuocTrongNuoc" name="Tỷ lệ mặt hàng" fill="#16a34a" />
                            <Bar dataKey="tyLeGiaTriThuocTrongNuoc" name="Tỷ lệ giá trị" fill="#2563eb" />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <div className="grid gap-6">
                <ChartCard title="Cơ cấu số lượng" description="Tổng hợp mặt hàng trúng thầu">
                    <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={quantityPie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{quantityPie.map((item, index) => <Cell key={item.name} fill={COLORS[index]} />)}</Pie><Tooltip formatter={(value) => formatNumber(Number(value))} /><Legend /></PieChart></ResponsiveContainer></div>
                </ChartCard>
                <ChartCard title="Cơ cấu giá trị" description="Tổng hợp giá trị thuốc">
                    <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={valuePie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>{valuePie.map((item, index) => <Cell key={item.name} fill={COLORS[index]} />)}</Pie><Tooltip formatter={(value) => `${formatNumber(Number(value))} VNĐ`} /><Legend /></PieChart></ResponsiveContainer></div>
                </ChartCard>
            </div>
        </div>
    );
}

function HeThongCungUngCharts({ data }: { data: Extract<TT25DashboardResult, { tab: 'he-thong-cung-ung' }> }) {
    const rows = data.rows.filter((row) => row.reportId).sort((a, b) => b.tongSoCoSoBanLe - a.tongSoCoSoBanLe);
    if (!rows.length) return <EmptyCharts />;
    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Cơ cấu hệ thống bán lẻ" description="Nhà thuốc, quầy thuốc và tủ thuốc theo đơn vị" className="xl:col-span-2">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 24 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" tickFormatter={formatNumber} />
                            <YAxis type="category" dataKey="tenDonVi" width={190} tick={{ fontSize: 12 }} />
                            <Tooltip formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="soNhaThuoc" stackId="retail" name="Nhà thuốc" fill="#2563eb" />
                            <Bar dataKey="soQuayThuoc" stackId="retail" name="Quầy thuốc" fill="#16a34a" />
                            <Bar dataKey="soTuThuoc" stackId="retail" name="Tủ thuốc" fill="#f59e0b" />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <ChartCard title="Mật độ cung ứng và nhân lực" description="Các chỉ tiêu trên 10.000 dân">
                <div className="h-96 table-scroll overflow-x-auto"><div style={{ minWidth: Math.max(720, rows.length * 76), height: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={rows} margin={{ bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                            <YAxis />
                            <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="soCoSoBanLeTren10kDan" name="Cơ sở bán lẻ/10.000 dân" fill="#0891b2" />
                            <Line type="monotone" dataKey="duocSyDHTren10kDan" name="Dược sĩ ĐH/10.000 dân" stroke="#dc2626" strokeWidth={2} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div></div>
            </ChartCard>

            <ChartCard title="Trình độ nhân lực Dược" description="So sánh các nhóm trình độ theo đơn vị">
                <div className="h-96 table-scroll overflow-x-auto"><div style={{ minWidth: Math.max(760, rows.length * 90), height: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} margin={{ bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                            <YAxis />
                            <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="tienSyDuocCK2" name="Tiến sĩ/CKII" fill="#7c3aed" />
                            <Bar dataKey="thacSyDuocCK1" name="Thạc sĩ/CKI" fill="#2563eb" />
                            <Bar dataKey="duocSyDaiHoc" name="Dược sĩ đại học" fill="#16a34a" />
                            <Bar dataKey="duocSyTrungCapKyThuat" name="Trung cấp/kỹ thuật" fill="#f59e0b" />
                            <Bar dataKey="duocTa" name="Dược tá" fill="#64748b" />
                        </BarChart>
                    </ResponsiveContainer>
                </div></div>
            </ChartCard>

            <ChartCard title="Hoạt động mỹ phẩm" description="Cơ sở sản xuất, phiếu công bố và giá trị mỹ phẩm" className="xl:col-span-2">
                <div className="h-96 table-scroll overflow-x-auto"><div style={{ minWidth: Math.max(760, rows.length * 86), height: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={rows} margin={{ bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                            <YAxis yAxisId="count" />
                            <YAxis yAxisId="value" orientation="right" tickFormatter={formatCompactCurrency} />
                            <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar yAxisId="count" dataKey="soCoSoSanXuatMyPham" name="Cơ sở sản xuất" fill="#0891b2" />
                            <Bar yAxisId="count" dataKey="soPhieuCongBo" name="Phiếu công bố" fill="#16a34a" />
                            <Line yAxisId="value" type="monotone" dataKey="giaTriMyPham" name="Giá trị mỹ phẩm (triệu đồng)" stroke="#dc2626" strokeWidth={2} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div></div>
            </ChartCard>
        </div>
    );
}

const QUALITY_COLUMNS = [
    ['thuocTong', 'Thuốc - tổng'],
    ['thuocCoSoLoai1', 'Cơ sở loại 1'],
    ['thuocCoSoLoai2', 'Cơ sở loại 2'],
    ['thuocSanXuatTrongNuoc', 'Sản xuất trong nước'],
    ['thuocNhapKhau', 'Nhập khẩu'],
    ['thuocHoaDuocSinhPham', 'Hóa dược, sinh phẩm'],
    ['thuocDuocLieu', 'Dược liệu'],
    ['nguyenLieuLamThuoc', 'Nguyên liệu làm thuốc'],
] as const;

function ChatLuongCharts({ data }: { data: Extract<TT25DashboardResult, { tab: 'chat-luong-thuoc-nguyen-lieu' }> }) {
    const rows = data.rows.filter((row) => row.reportId).sort((a, b) => b.tyLeMauKhongDat - a.tyLeMauKhongDat);
    if (!rows.length) return <EmptyCharts />;
    const maxHeatValue = Math.max(1, ...rows.flatMap((row) => QUALITY_COLUMNS.map(([key]) => row.sampleBreakdown[key] || 0)));
    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <ChartCard title="Mẫu kiểm tra và tỷ lệ không đạt" description="Cột thể hiện số mẫu, đường thể hiện tỷ lệ không đạt" className="xl:col-span-2">
                <div className="h-[430px] table-scroll overflow-x-auto"><div style={{ minWidth: Math.max(820, rows.length * 88), height: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={rows} margin={{ bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="maDonVi" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                            <YAxis yAxisId="count" />
                            <YAxis yAxisId="rate" orientation="right" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                            <Tooltip labelFormatter={(_, payload) => payload?.[0]?.payload?.tenDonVi || ''} formatter={(value, name) => name === 'Tỷ lệ không đạt' ? formatPercent(Number(value)) : formatNumber(Number(value))} />
                            <Legend />
                            <Bar yAxisId="count" dataKey="mauLayKiemTra" name="Mẫu kiểm tra" fill="#2563eb" />
                            <Bar yAxisId="count" dataKey="mauKhongDat" name="Mẫu không đạt" fill="#f59e0b" />
                            <Line yAxisId="rate" type="monotone" dataKey="tyLeMauKhongDat" name="Tỷ lệ không đạt" stroke="#dc2626" strokeWidth={2} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div></div>
            </ChartCard>

            <ChartCard title="Mức độ vi phạm" description="Số mẫu vi phạm mức độ 1, 2 và 3">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 24 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="tenDonVi" width={175} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(value) => formatNumber(Number(value))} />
                            <Legend />
                            <Bar dataKey="viPhamMucDo1" stackId="violation" name="Mức độ 1" fill="#dc2626" />
                            <Bar dataKey="viPhamMucDo2" stackId="violation" name="Mức độ 2" fill="#f59e0b" />
                            <Bar dataKey="viPhamMucDo3" stackId="violation" name="Mức độ 3" fill="#2563eb" />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <ChartCard title="Phát hiện thuốc giả" description="Số lô thuốc giả phát hiện theo đơn vị">
                <HorizontalChart rowCount={rows.length}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} layout="vertical" margin={{ left: 24, right: 24 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="tenDonVi" width={175} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(value) => formatNumber(Number(value))} />
                            <Bar dataKey="loThuocGia" name="Lô thuốc giả" fill="#7c3aed" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </HorizontalChart>
            </ChartCard>

            <ChartCard title="Bản đồ nhiệt nhóm mẫu" description="Màu đậm hơn tương ứng số mẫu kiểm tra lớn hơn" className="xl:col-span-2">
                <div className="table-scroll overflow-x-auto">
                    <table className="min-w-[1100px] w-full border-collapse text-xs">
                        <thead><tr><th className="sticky left-0 z-10 border bg-gray-50 px-3 py-2 text-left">Đơn vị</th>{QUALITY_COLUMNS.map(([key, label]) => <th key={key} className="border bg-gray-50 px-3 py-2 text-center font-medium">{label}</th>)}</tr></thead>
                        <tbody>{rows.map((row) => <tr key={row.donViId}><td className="sticky left-0 z-10 border bg-white px-3 py-2 font-medium">{row.tenDonVi}</td>{QUALITY_COLUMNS.map(([key]) => {
                            const value = row.sampleBreakdown[key] || 0;
                            const opacity = value === 0 ? 0.04 : 0.18 + (value / maxHeatValue) * 0.72;
                            return <td key={key} className="border px-3 py-2 text-center font-semibold" style={{ backgroundColor: `rgba(37, 99, 235, ${opacity})`, color: opacity > 0.55 ? 'white' : '#1f2937' }}>{formatNumber(value)}</td>;
                        })}</tr>)}</tbody>
                    </table>
                </div>
            </ChartCard>
        </div>
    );
}

export default function TT25DashboardCharts({ data }: { data: TT25DashboardResult }) {
    if (data.tab === 'gia-tri-thuoc') return <GiaTriThuocCharts data={data} />;
    if (data.tab === 'thuoc-trong-nuoc') return <ThuocTrongNuocCharts data={data} />;
    if (data.tab === 'he-thong-cung-ung') return <HeThongCungUngCharts data={data} />;
    if (data.tab === 'chat-luong-thuoc-nguyen-lieu') return <ChatLuongCharts data={data} />;
    return <NhanLucCharts data={data} />;
}
