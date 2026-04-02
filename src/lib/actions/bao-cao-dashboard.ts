'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Get overview statistics for dashboard
export async function getDashboardOverview() {
    const session = await auth();
    if (!session?.user) {
        return { error: 'Unauthorized' };
    }

    try {
        // Count total units that have submitted reports
        const totalUnits = await prisma.donVi.count();

        // Count approved reports by type
        const [nhanLucCount, giaTriThuocCount, thuocTrongNuocCount] = await Promise.all([
            prisma.baoCaoNhanLucDLS.count({
                where: { trangThaiDuyet: 'APPROVED' }
            }),
            prisma.baoCaoGiaTriThuoc.count({
                where: { trangThaiDuyet: 'APPROVED' }
            }),
            prisma.baoCaoThuocTrongNuoc.count({
                where: { trangThaiDuyet: 'APPROVED' }
            })
        ]);

        // Count units that submitted at least one report
        const unitsWithReports = await prisma.donVi.findMany({
            where: {
                OR: [
                    { baoCaoNhanLucDLS: { some: { trangThai: 'SUBMITTED' } } },
                    { baoCaoGiaTriThuoc: { some: { trangThai: 'SUBMITTED' } } },
                    { baoCaoThuocTrongNuoc: { some: { trangThai: 'SUBMITTED' } } }
                ]
            },
            select: { id: true }
        });

        return {
            totalUnits,
            unitsSubmitted: unitsWithReports.length,
            approvedReports: {
                nhanLuc: nhanLucCount,
                giaTriThuoc: giaTriThuocCount,
                thuocTrongNuoc: thuocTrongNuocCount,
                total: nhanLucCount + giaTriThuocCount + thuocTrongNuocCount
            }
        };
    } catch (error) {
        console.error('Error fetching dashboard overview:', error);
        return { error: 'Failed to fetch overview data' };
    }
}

// Get DLS workforce statistics for all units
export async function getDashboardNhanLucDLS() {
    const session = await auth();
    if (!session?.user) {
        return { error: 'Unauthorized' };
    }

    try {
        // Fetch only approved reports
        const reports = await prisma.baoCaoNhanLucDLS.findMany({
            where: {
                trangThaiDuyet: 'APPROVED'
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                        maDonVi: true
                    }
                }
            },
            orderBy: { ngayBaoCao: 'desc' }
        });

        // Transform data for charts
        const chartData = reports.map(report => ({
            donVi: report.donVi.tenDonVi,
            maDonVi: report.donVi.maDonVi,
            sauDaiHoc: report.sauDaiHoc,
            daiHocDuoc: report.daiHocDuoc,
            kiemNhiem: report.soLuongKiemNhiem,
            coChungChi: report.soLuongCoChungChi,
            namBaoCao: report.namBaoCao,
            ngayBaoCao: report.ngayBaoCao
        }));

        // Calculate totals
        const totals = {
            sauDaiHoc: reports.reduce((sum, r) => sum + r.sauDaiHoc, 0),
            daiHocDuoc: reports.reduce((sum, r) => sum + r.daiHocDuoc, 0),
            kiemNhiem: reports.reduce((sum, r) => sum + r.soLuongKiemNhiem, 0),
            coChungChi: reports.reduce((sum, r) => sum + r.soLuongCoChungChi, 0)
        };

        return { data: chartData, totals };
    } catch (error) {
        console.error('Error fetching DLS workforce data:', error);
        return { error: 'Failed to fetch workforce data' };
    }
}

// Get medicine value statistics for all units
export async function getDashboardGiaTriThuoc() {
    const session = await auth();
    if (!session?.user) {
        return { error: 'Unauthorized' };
    }

    try {
        // Fetch only approved reports
        const reports = await prisma.baoCaoGiaTriThuoc.findMany({
            where: {
                trangThaiDuyet: 'APPROVED'
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                        maDonVi: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Transform data for charts (convert BigInt to Number for JSON serialization)
        const chartData = reports.map(report => ({
            donVi: report.donVi.tenDonVi,
            maDonVi: report.donVi.maDonVi,
            kyBaoCao: report.kyBaoCao,
            tongGiaTriSuDung: Number(report.tongGiaTriSuDung),
            thuocBietDuocGoc: Number(report.thuocBietDuocGoc),
            thuocGeneric: Number(report.thuocGeneric),
            thuocDuocLieu: Number(report.thuocDuocLieu),
            khangSinh: Number(report.khangSinh),
            vacXin: Number(report.vacXin),
            sinhPham: Number(report.sinhPham),
            thuocPhongXa: Number(report.thuocPhongXa),
            giaTriBHYT: Number(report.giaTriBHYT),
            giaTriVienTro: Number(report.giaTriVienTro),
            tuNgay: report.tuNgay,
            denNgay: report.denNgay
        }));

        // Calculate totals
        const totals = {
            tongGiaTriSuDung: reports.reduce((sum, r) => sum + Number(r.tongGiaTriSuDung), 0),
            thuocBietDuocGoc: reports.reduce((sum, r) => sum + Number(r.thuocBietDuocGoc), 0),
            thuocGeneric: reports.reduce((sum, r) => sum + Number(r.thuocGeneric), 0),
            thuocDuocLieu: reports.reduce((sum, r) => sum + Number(r.thuocDuocLieu), 0),
            khangSinh: reports.reduce((sum, r) => sum + Number(r.khangSinh), 0),
            vacXin: reports.reduce((sum, r) => sum + Number(r.vacXin), 0),
            sinhPham: reports.reduce((sum, r) => sum + Number(r.sinhPham), 0),
            thuocPhongXa: reports.reduce((sum, r) => sum + Number(r.thuocPhongXa), 0),
            giaTriBHYT: reports.reduce((sum, r) => sum + Number(r.giaTriBHYT), 0),
            giaTriVienTro: reports.reduce((sum, r) => sum + Number(r.giaTriVienTro), 0)
        };

        return { data: chartData, totals };
    } catch (error) {
        console.error('Error fetching medicine value data:', error);
        return { error: 'Failed to fetch medicine value data' };
    }
}

// Get domestic medicine usage statistics for all units
export async function getDashboardThuocTrongNuoc() {
    const session = await auth();
    if (!session?.user) {
        return { error: 'Unauthorized' };
    }

    try {
        // Fetch only approved reports
        const reports = await prisma.baoCaoThuocTrongNuoc.findMany({
            where: {
                trangThaiDuyet: 'APPROVED'
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                        maDonVi: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Transform data for charts
        const chartData = reports.map(report => ({
            donVi: report.donVi.tenDonVi,
            maDonVi: report.donVi.maDonVi,
            kyBaoCao: report.kyBaoCao,
            soLuongThuocTrungThau: report.soLuongThuocTrungThau,
            soLuongThuocTrongNuocTrungThau: report.soLuongThuocTrongNuocTrungThau,
            tyLeMathangThuocTrongNuoc: report.tyLeMathangThuocTrongNuoc,
            tongSoTienThuoc: Number(report.tongSoTienThuoc),
            tongSoTienThuocTrongNuoc: Number(report.tongSoTienThuocTrongNuoc),
            tyLeGiaTriThuocTrongNuoc: report.tyLeGiaTriThuocTrongNuoc,
            tuNgay: report.tuNgay,
            denNgay: report.denNgay
        }));

        // Calculate totals and averages
        const totalSoLuong = reports.reduce((sum, r) => sum + r.soLuongThuocTrungThau, 0);
        const totalSoLuongTrongNuoc = reports.reduce((sum, r) => sum + r.soLuongThuocTrongNuocTrungThau, 0);
        const totalGiaTri = reports.reduce((sum, r) => sum + Number(r.tongSoTienThuoc), 0);
        const totalGiaTriTrongNuoc = reports.reduce((sum, r) => sum + Number(r.tongSoTienThuocTrongNuoc), 0);

        const totals = {
            soLuongThuocTrungThau: totalSoLuong,
            soLuongThuocTrongNuocTrungThau: totalSoLuongTrongNuoc,
            tongSoTienThuoc: totalGiaTri,
            tongSoTienThuocTrongNuoc: totalGiaTriTrongNuoc,
            tyLeMathangTrungBinh: totalSoLuong > 0 ? (totalSoLuongTrongNuoc / totalSoLuong) * 100 : 0,
            tyLeGiaTriTrungBinh: totalGiaTri > 0 ? (totalGiaTriTrongNuoc / totalGiaTri) * 100 : 0
        };

        return { data: chartData, totals };
    } catch (error) {
        console.error('Error fetching domestic medicine data:', error);
        return { error: 'Failed to fetch domestic medicine data' };
    }
}
