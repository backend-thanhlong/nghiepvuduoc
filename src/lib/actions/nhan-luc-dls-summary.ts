'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { formatVietnameseDate } from '@/lib/utils/date-server';

export type NhanLucDLSApprovalFilter = 'APPROVED' | 'PENDING' | 'ALL';

export type NhanLucDLSSummaryRow = {
    reportId: string;
    donViId: string;
    maDonVi: string;
    tenDonVi: string;
    namBaoCao: number;
    ngayBaoCao: string;
    sauDaiHoc: number;
    daiHocDuoc: number;
    khac: string;
    soLuongKiemNhiem: number;
    soLuongCoChungChi: number;
    trangThaiDuyet: string;
};

export type NhanLucDLSSummaryTotals = {
    sauDaiHoc: number;
    daiHocDuoc: number;
    soLuongKiemNhiem: number;
    soLuongCoChungChi: number;
    unitsSubmitted: number;
    totalUnits: number;
};

export type NhanLucDLSSummaryResult =
    | { success: false; message: string }
    | {
        success: true;
        selectedYear: number;
        selectedApproval: NhanLucDLSApprovalFilter;
        availableYears: number[];
        rows: NhanLucDLSSummaryRow[];
        totals: NhanLucDLSSummaryTotals;
    };

function normalizeApprovalFilter(value: string | undefined): NhanLucDLSApprovalFilter {
    if (value === 'PENDING') return 'PENDING';
    if (value === 'ALL') return 'ALL';
    return 'APPROVED';
}

function normalizeYear(value: string | number | undefined, fallbackYear: number) {
    const year = Number(value);
    if (Number.isInteger(year) && year >= 2000 && year <= 2100) {
        return year;
    }

    return fallbackYear;
}

export async function getNhanLucDLSSummary(params?: {
    namBaoCao?: string | number;
    trangThaiDuyet?: string;
}): Promise<NhanLucDLSSummaryResult> {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
        return { success: false, message: 'Bạn không có quyền xem tổng hợp báo cáo.' };
    }

    try {
        const currentYear = new Date().getFullYear();
        const selectedApproval = normalizeApprovalFilter(params?.trangThaiDuyet);

        const submittedYears = await prisma.baoCaoNhanLucDLS.findMany({
            where: { trangThai: 'SUBMITTED' },
            select: { namBaoCao: true },
            distinct: ['namBaoCao'],
            orderBy: { namBaoCao: 'desc' },
        });
        const availableYears = submittedYears.map((item) => item.namBaoCao);
        const fallbackYear = availableYears[0] ?? currentYear;
        const selectedYear = normalizeYear(params?.namBaoCao, fallbackYear);

        const where = {
            namBaoCao: selectedYear,
            trangThai: 'SUBMITTED',
            ...(selectedApproval === 'ALL' ? {} : { trangThaiDuyet: selectedApproval }),
        };

        const [reports, totalUnits] = await Promise.all([
            prisma.baoCaoNhanLucDLS.findMany({
                where,
                include: {
                    donVi: {
                        select: {
                            id: true,
                            maDonVi: true,
                            tenDonVi: true,
                        },
                    },
                },
                orderBy: [
                    { donViId: 'asc' },
                    { ngayBaoCao: 'desc' },
                    { createdAt: 'desc' },
                ],
            }),
            prisma.donVi.count(),
        ]);

        const latestReportByUnit = new Map<string, (typeof reports)[number]>();
        for (const report of reports) {
            if (!latestReportByUnit.has(report.donViId)) {
                latestReportByUnit.set(report.donViId, report);
            }
        }

        const rows = Array.from(latestReportByUnit.values())
            .sort((left, right) => left.donVi.tenDonVi.localeCompare(right.donVi.tenDonVi, 'vi'))
            .map((report) => ({
                reportId: report.id,
                donViId: report.donViId,
                maDonVi: report.donVi.maDonVi,
                tenDonVi: report.donVi.tenDonVi,
                namBaoCao: report.namBaoCao,
                ngayBaoCao: formatVietnameseDate(report.ngayBaoCao),
                sauDaiHoc: report.sauDaiHoc,
                daiHocDuoc: report.daiHocDuoc,
                khac: report.khac || '',
                soLuongKiemNhiem: report.soLuongKiemNhiem,
                soLuongCoChungChi: report.soLuongCoChungChi,
                trangThaiDuyet: report.trangThaiDuyet,
            }));

        const totals = rows.reduce<NhanLucDLSSummaryTotals>(
            (summary, row) => ({
                ...summary,
                sauDaiHoc: summary.sauDaiHoc + row.sauDaiHoc,
                daiHocDuoc: summary.daiHocDuoc + row.daiHocDuoc,
                soLuongKiemNhiem: summary.soLuongKiemNhiem + row.soLuongKiemNhiem,
                soLuongCoChungChi: summary.soLuongCoChungChi + row.soLuongCoChungChi,
            }),
            {
                sauDaiHoc: 0,
                daiHocDuoc: 0,
                soLuongKiemNhiem: 0,
                soLuongCoChungChi: 0,
                unitsSubmitted: rows.length,
                totalUnits,
            }
        );

        return {
            success: true,
            selectedYear,
            selectedApproval,
            availableYears: availableYears.includes(selectedYear)
                ? availableYears
                : [selectedYear, ...availableYears],
            rows,
            totals,
        };
    } catch (error) {
        console.error('Error creating DLS workforce summary:', error);
        return { success: false, message: 'Lỗi khi tổng hợp báo cáo nhân lực DLS.' };
    }
}
