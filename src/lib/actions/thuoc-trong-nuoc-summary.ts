'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { formatVietnameseDate, getVietnameseDateParts } from '@/lib/utils/date-server';
import type { Prisma } from '@prisma/client';
import ExcelJS from 'exceljs';

export type ThuocTrongNuocApprovalFilter = 'APPROVED' | 'PENDING' | 'ALL';
export type ThuocTrongNuocPeriodFilter = 'KY_1' | 'KY_2' | 'ALL';

export type ThuocTrongNuocSummaryRow = {
    reportId: string;
    donViId: string;
    maDonVi: string;
    tenDonVi: string;
    loaiDonVi: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    soLuongThuocTrungThau: number;
    soLuongThuocTrongNuocTrungThau: number;
    tyLeMathangThuocTrongNuoc: number;
    tongSoTienThuoc: number;
    tongSoTienThuocTrongNuoc: number;
    tyLeGiaTriThuocTrongNuoc: number;
    trangThaiDuyet: string;
};

export type ThuocTrongNuocSummaryTotals = {
    soLuongThuocTrungThau: number;
    soLuongThuocTrongNuocTrungThau: number;
    tyLeMathangThuocTrongNuoc: number;
    tongSoTienThuoc: number;
    tongSoTienThuocTrongNuoc: number;
    tyLeGiaTriThuocTrongNuoc: number;
    unitsSubmitted: number;
    totalUnits: number;
};

export type ThuocTrongNuocSummaryResult =
    | { success: false; message: string }
    | {
        success: true;
        selectedYear: number;
        selectedPeriod: ThuocTrongNuocPeriodFilter;
        selectedApproval: ThuocTrongNuocApprovalFilter;
        availableYears: number[];
        rows: ThuocTrongNuocSummaryRow[];
        totals: ThuocTrongNuocSummaryTotals;
    };

type ExcelExportResult =
    | { success: false; message: string }
    | { success: true; data: string; fileName: string; message: string };

type ThuocTrongNuocSummaryExportParams = {
    namBaoCao?: string | number;
    kyBaoCao?: string;
    trangThaiDuyet?: string;
};

function normalizeApprovalFilter(value: string | undefined): ThuocTrongNuocApprovalFilter {
    if (value === 'PENDING') return 'PENDING';
    if (value === 'ALL') return 'ALL';
    return 'APPROVED';
}

function normalizePeriodFilter(value: string | undefined): ThuocTrongNuocPeriodFilter {
    if (value === 'KY_1') return 'KY_1';
    if (value === 'KY_2') return 'KY_2';
    return 'ALL';
}

function normalizeYear(value: string | number | undefined, fallbackYear: number) {
    const year = Number(value);
    if (Number.isInteger(year) && year >= 2000 && year <= 2100) {
        return year;
    }

    return fallbackYear;
}

function getReportYear(date: Date) {
    const parts = getVietnameseDateParts(date);
    return parts ? Number(parts.year) : date.getFullYear();
}

function createYearRange(year: number) {
    return {
        gte: new Date(`${year}-01-01T00:00:00.000Z`),
        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`),
    };
}

function calculateRatio(part: number, total: number) {
    return total > 0 ? (part / total) * 100 : 0;
}

function emptyTotals(totalUnits: number): ThuocTrongNuocSummaryTotals {
    return {
        soLuongThuocTrungThau: 0,
        soLuongThuocTrongNuocTrungThau: 0,
        tyLeMathangThuocTrongNuoc: 0,
        tongSoTienThuoc: 0,
        tongSoTienThuocTrongNuoc: 0,
        tyLeGiaTriThuocTrongNuoc: 0,
        unitsSubmitted: 0,
        totalUnits,
    };
}

function getPeriodLabel(value: string) {
    if (value === 'KY_1') return 'Kỳ 1';
    if (value === 'KY_2') return 'Kỳ 2';
    return value;
}

function getApprovalLabel(value: string) {
    if (value === 'APPROVED') return 'Đã duyệt';
    if (value === 'PENDING') return 'Chờ duyệt';
    if (value === 'REJECTED') return 'Đã từ chối';
    return value;
}

function getFilterLabel(summary: Extract<ThuocTrongNuocSummaryResult, { success: true }>) {
    const period = summary.selectedPeriod === 'ALL' ? 'Tất cả kỳ' : getPeriodLabel(summary.selectedPeriod);
    const approval = summary.selectedApproval === 'ALL' ? 'Tất cả đã nộp' : getApprovalLabel(summary.selectedApproval);

    return `Năm ${summary.selectedYear} - ${period} - ${approval}`;
}

export async function getThuocTrongNuocSummary(params?: {
    namBaoCao?: string | number;
    kyBaoCao?: string;
    trangThaiDuyet?: string;
}): Promise<ThuocTrongNuocSummaryResult> {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
        return { success: false, message: 'Bạn không có quyền xem tổng hợp báo cáo.' };
    }

    try {
        const currentYear = new Date().getFullYear();
        const selectedPeriod = normalizePeriodFilter(params?.kyBaoCao);
        const selectedApproval = normalizeApprovalFilter(params?.trangThaiDuyet);

        const submittedReportDates = await prisma.baoCaoThuocTrongNuoc.findMany({
            where: { trangThai: 'SUBMITTED' },
            select: { denNgay: true },
            orderBy: { denNgay: 'desc' },
        });
        const availableYears = Array.from(
            new Set(submittedReportDates.map((item) => getReportYear(item.denNgay)))
        ).sort((left, right) => right - left);
        const fallbackYear = availableYears[0] ?? currentYear;
        const selectedYear = normalizeYear(params?.namBaoCao, fallbackYear);

        const where: Prisma.BaoCaoThuocTrongNuocWhereInput = {
            trangThai: 'SUBMITTED',
            denNgay: createYearRange(selectedYear),
            ...(selectedPeriod === 'ALL' ? {} : { kyBaoCao: selectedPeriod }),
            ...(selectedApproval === 'ALL' ? {} : { trangThaiDuyet: selectedApproval }),
        };

        const [reports, totalUnits] = await Promise.all([
            prisma.baoCaoThuocTrongNuoc.findMany({
                where,
                include: {
                    donVi: {
                        select: {
                            id: true,
                            maDonVi: true,
                            tenDonVi: true,
                            loaiDonVi: true,
                        },
                    },
                },
                orderBy: [
                    { denNgay: 'desc' },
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
            .sort((left, right) => {
                const typeOrder = left.donVi.loaiDonVi.localeCompare(right.donVi.loaiDonVi, 'vi');
                if (typeOrder !== 0) return typeOrder;

                return left.donVi.tenDonVi.localeCompare(right.donVi.tenDonVi, 'vi');
            })
            .map((report) => ({
                reportId: report.id,
                donViId: report.donViId,
                maDonVi: report.donVi.maDonVi,
                tenDonVi: report.donVi.tenDonVi,
                loaiDonVi: report.donVi.loaiDonVi,
                kyBaoCao: report.kyBaoCao,
                tuNgay: formatVietnameseDate(report.tuNgay),
                denNgay: formatVietnameseDate(report.denNgay),
                soLuongThuocTrungThau: report.soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau: report.soLuongThuocTrongNuocTrungThau,
                tyLeMathangThuocTrongNuoc: report.tyLeMathangThuocTrongNuoc,
                tongSoTienThuoc: Number(report.tongSoTienThuoc),
                tongSoTienThuocTrongNuoc: Number(report.tongSoTienThuocTrongNuoc),
                tyLeGiaTriThuocTrongNuoc: report.tyLeGiaTriThuocTrongNuoc,
                trangThaiDuyet: report.trangThaiDuyet,
            }));

        const rawTotals = rows.reduce<ThuocTrongNuocSummaryTotals>(
            (summary, row) => ({
                ...summary,
                soLuongThuocTrungThau: summary.soLuongThuocTrungThau + row.soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau: summary.soLuongThuocTrongNuocTrungThau + row.soLuongThuocTrongNuocTrungThau,
                tongSoTienThuoc: summary.tongSoTienThuoc + row.tongSoTienThuoc,
                tongSoTienThuocTrongNuoc: summary.tongSoTienThuocTrongNuoc + row.tongSoTienThuocTrongNuoc,
            }),
            {
                ...emptyTotals(totalUnits),
                unitsSubmitted: rows.length,
            }
        );

        const totals = {
            ...rawTotals,
            tyLeMathangThuocTrongNuoc: calculateRatio(
                rawTotals.soLuongThuocTrongNuocTrungThau,
                rawTotals.soLuongThuocTrungThau
            ),
            tyLeGiaTriThuocTrongNuoc: calculateRatio(
                rawTotals.tongSoTienThuocTrongNuoc,
                rawTotals.tongSoTienThuoc
            ),
        };

        return {
            success: true,
            selectedYear,
            selectedPeriod,
            selectedApproval,
            availableYears: availableYears.includes(selectedYear)
                ? availableYears
                : [selectedYear, ...availableYears],
            rows,
            totals,
        };
    } catch (error) {
        console.error('Error creating domestic medicine summary:', error);
        return { success: false, message: 'Lỗi khi tổng hợp báo cáo thuốc trong nước.' };
    }
}

export async function exportThuocTrongNuocSummaryToExcel(params?: ThuocTrongNuocSummaryExportParams): Promise<ExcelExportResult> {
    try {
        const summary = await getThuocTrongNuocSummary(params);

        if (!summary.success) {
            return summary;
        }

        if (summary.rows.length === 0) {
            return { success: false, message: 'Không có dữ liệu tổng hợp để xuất Excel.' };
        }

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'NghiepVuDuoc';
        workbook.created = new Date();

        const worksheet = workbook.addWorksheet('Tổng hợp thuốc trong nước');
        worksheet.columns = [
            { header: 'STT', key: 'stt', width: 8 },
            { header: 'Loại đơn vị', key: 'loaiDonVi', width: 30 },
            { header: 'Đơn vị', key: 'tenDonVi', width: 36 },
            { header: 'Mã đơn vị', key: 'maDonVi', width: 14 },
            { header: 'Kỳ', key: 'kyBaoCao', width: 12 },
            { header: 'Thời gian', key: 'thoiGian', width: 24 },
            { header: 'SL trúng thầu', key: 'soLuongThuocTrungThau', width: 16 },
            { header: 'SL trong nước', key: 'soLuongThuocTrongNuocTrungThau', width: 16 },
            { header: 'Tỷ lệ SL', key: 'tyLeMathangThuocTrongNuoc', width: 14 },
            { header: 'Tổng giá trị', key: 'tongSoTienThuoc', width: 20 },
            { header: 'Giá trị trong nước', key: 'tongSoTienThuocTrongNuoc', width: 20 },
            { header: 'Tỷ lệ giá trị', key: 'tyLeGiaTriThuocTrongNuoc', width: 14 },
            { header: 'Trạng thái', key: 'trangThaiDuyet', width: 16 },
        ];

        worksheet.spliceRows(1, 0, ['TỔNG HỢP TÌNH HÌNH SỬ DỤNG THUỐC TRONG NƯỚC']);
        worksheet.mergeCells(1, 1, 1, 13);
        worksheet.getCell('A1').font = { bold: true, size: 14 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        worksheet.spliceRows(2, 0, [getFilterLabel(summary)]);
        worksheet.mergeCells(2, 1, 2, 13);
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        const headerRow = worksheet.getRow(3);
        headerRow.font = { bold: true };
        headerRow.eachCell((cell) => {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFEFF6FF' },
            };
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' },
            };
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        });

        const groupedRows = summary.rows.reduce<Array<{ loaiDonVi: string; rows: ThuocTrongNuocSummaryRow[] }>>((groups, row) => {
            const lastGroup = groups[groups.length - 1];

            if (lastGroup?.loaiDonVi === row.loaiDonVi) {
                lastGroup.rows.push(row);
            } else {
                groups.push({
                    loaiDonVi: row.loaiDonVi || 'Chưa phân loại',
                    rows: [row],
                });
            }

            return groups;
        }, []);
        const rowNumbers = new Map(summary.rows.map((row, index) => [row.reportId, index + 1]));

        for (const group of groupedRows) {
            const groupRow = worksheet.addRow([`${group.loaiDonVi} (${group.rows.length} đơn vị)`]);
            worksheet.mergeCells(groupRow.number, 1, groupRow.number, 13);
            groupRow.font = { bold: true, color: { argb: 'FF1E3A8A' } };
            groupRow.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFDBEAFE' },
            };

            for (const row of group.rows) {
                worksheet.addRow({
                    stt: rowNumbers.get(row.reportId),
                    loaiDonVi: row.loaiDonVi,
                    tenDonVi: row.tenDonVi,
                    maDonVi: row.maDonVi,
                    kyBaoCao: getPeriodLabel(row.kyBaoCao),
                    thoiGian: `${row.tuNgay} - ${row.denNgay}`,
                    soLuongThuocTrungThau: row.soLuongThuocTrungThau,
                    soLuongThuocTrongNuocTrungThau: row.soLuongThuocTrongNuocTrungThau,
                    tyLeMathangThuocTrongNuoc: row.tyLeMathangThuocTrongNuoc,
                    tongSoTienThuoc: row.tongSoTienThuoc,
                    tongSoTienThuocTrongNuoc: row.tongSoTienThuocTrongNuoc,
                    tyLeGiaTriThuocTrongNuoc: row.tyLeGiaTriThuocTrongNuoc,
                    trangThaiDuyet: getApprovalLabel(row.trangThaiDuyet),
                });
            }
        }

        const totalRow = worksheet.addRow({
            stt: 'Tổng cộng',
            soLuongThuocTrungThau: summary.totals.soLuongThuocTrungThau,
            soLuongThuocTrongNuocTrungThau: summary.totals.soLuongThuocTrongNuocTrungThau,
            tyLeMathangThuocTrongNuoc: summary.totals.tyLeMathangThuocTrongNuoc,
            tongSoTienThuoc: summary.totals.tongSoTienThuoc,
            tongSoTienThuocTrongNuoc: summary.totals.tongSoTienThuocTrongNuoc,
            tyLeGiaTriThuocTrongNuoc: summary.totals.tyLeGiaTriThuocTrongNuoc,
            trangThaiDuyet: '-',
        });
        worksheet.mergeCells(totalRow.number, 1, totalRow.number, 6);
        totalRow.font = { bold: true };
        totalRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF3F4F6' },
        };

        worksheet.eachRow((row, rowNumber) => {
            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' },
                };

                if (rowNumber > 3 && colNumber >= 7 && colNumber <= 8) {
                    cell.numFmt = '#,##0';
                    cell.alignment = { horizontal: 'right' };
                }

                if (rowNumber > 3 && (colNumber === 9 || colNumber === 12)) {
                    cell.numFmt = '0.00';
                    cell.alignment = { horizontal: 'right' };
                }

                if (rowNumber > 3 && colNumber >= 10 && colNumber <= 11) {
                    cell.numFmt = '#,##0.00';
                    cell.alignment = { horizontal: 'right' };
                }
            });
        });

        worksheet.views = [{ state: 'frozen', ySplit: 3 }];

        const excelBuffer = await workbook.xlsx.writeBuffer();
        const base64 = Buffer.from(excelBuffer).toString('base64');
        const fileName = `Tong_hop_thuoc_trong_nuoc_${summary.selectedYear}_${new Date().toISOString().split('T')[0]}.xlsx`;

        return {
            success: true,
            data: base64,
            fileName,
            message: `Xuất thành công ${summary.rows.length} dòng dữ liệu tổng hợp.`,
        };
    } catch (error) {
        console.error('Error exporting domestic medicine summary to Excel:', error);
        return { success: false, message: 'Lỗi khi xuất Excel tổng hợp thuốc trong nước.' };
    }
}
