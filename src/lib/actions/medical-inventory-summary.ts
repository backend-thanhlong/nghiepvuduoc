'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { formatVietnameseDate, getVietnameseDateParts } from '@/lib/utils/date-server';
import type { Prisma } from '@prisma/client';

export type MedicalInventoryApprovalFilter = 'APPROVED' | 'PENDING' | 'ALL';
export type MedicalInventoryPeriodFilter = 'KY_1' | 'KY_2' | 'ALL';
export type MedicalInventorySummaryTab = 'don-vi' | 'so-dang-ky';

type InventoryTotals = {
    tonKhoKyTruoc: number;
    nhapTrongKy: number;
    tongSo: number;
    xuatTrongKy: number;
    haoHut: number;
    tonKhoCuoiKy: number;
};

export type MedicalInventoryUnitRow = InventoryTotals & {
    itemId: string;
    reportId: string;
    donViId: string;
    maDonVi: string;
    tenDonVi: string;
    loaiDonVi: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    stt: number;
    hoatChat: string;
    tenThuoc: string;
    soDangKyLuuHanh: string;
    dangBaoChe: string;
    nongDoHamLuong: string;
    donViTinh: string;
    trangThaiDuyet: string;
};

export type MedicalInventoryRegistrationRow = InventoryTotals & {
    groupKey: string;
    soDangKyLuuHanh: string;
    tenThuoc: string;
    hoatChat: string;
    nongDoHamLuong: string;
    donViTinh: string;
    unitCount: number;
    medicineItemCount: number;
    units: Array<{
        donViId: string;
        maDonVi: string;
        tenDonVi: string;
    }>;
};

export type MedicalInventoryUnitTotals = InventoryTotals & {
    unitsSubmitted: number;
    totalUnits: number;
    medicineItemCount: number;
};

export type MedicalInventoryRegistrationTotals = InventoryTotals & {
    registrationGroupCount: number;
    medicineItemCount: number;
};

export type MedicalInventorySummaryResult =
    | { success: false; message: string }
    | {
        success: true;
        selectedYear: number;
        selectedPeriod: MedicalInventoryPeriodFilter;
        selectedApproval: MedicalInventoryApprovalFilter;
        activeTab: MedicalInventorySummaryTab;
        availableYears: number[];
        unitRows: MedicalInventoryUnitRow[];
        registrationRows: MedicalInventoryRegistrationRow[];
        unitTotals: MedicalInventoryUnitTotals;
        registrationTotals: MedicalInventoryRegistrationTotals;
    };

const INVENTORY_ZERO: InventoryTotals = {
    tonKhoKyTruoc: 0,
    nhapTrongKy: 0,
    tongSo: 0,
    xuatTrongKy: 0,
    haoHut: 0,
    tonKhoCuoiKy: 0,
};

function normalizeApprovalFilter(value: string | undefined): MedicalInventoryApprovalFilter {
    if (value === 'PENDING') return 'PENDING';
    if (value === 'ALL') return 'ALL';
    return 'APPROVED';
}

function normalizePeriodFilter(value: string | undefined): MedicalInventoryPeriodFilter {
    if (value === 'KY_1') return 'KY_1';
    if (value === 'KY_2') return 'KY_2';
    return 'ALL';
}

function normalizeTab(value: string | undefined): MedicalInventorySummaryTab {
    return value === 'so-dang-ky' ? 'so-dang-ky' : 'don-vi';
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

function emptyUnitTotals(totalUnits: number): MedicalInventoryUnitTotals {
    return {
        ...INVENTORY_ZERO,
        unitsSubmitted: 0,
        totalUnits,
        medicineItemCount: 0,
    };
}

function emptyRegistrationTotals(): MedicalInventoryRegistrationTotals {
    return {
        ...INVENTORY_ZERO,
        registrationGroupCount: 0,
        medicineItemCount: 0,
    };
}

function addInventoryTotals<T extends InventoryTotals>(target: T, source: InventoryTotals) {
    target.tonKhoKyTruoc += source.tonKhoKyTruoc;
    target.nhapTrongKy += source.nhapTrongKy;
    target.tongSo += source.tongSo;
    target.xuatTrongKy += source.xuatTrongKy;
    target.haoHut += source.haoHut;
    target.tonKhoCuoiKy += source.tonKhoCuoiKy;
}

function getItemTotals(item: {
    tonKhoKyTruoc: unknown;
    nhapTrongKy: unknown;
    tongSo: unknown;
    xuatTrongKy: unknown;
    haoHut: unknown;
    tonKhoCuoiKy: unknown;
}): InventoryTotals {
    return {
        tonKhoKyTruoc: Number(item.tonKhoKyTruoc),
        nhapTrongKy: Number(item.nhapTrongKy),
        tongSo: Number(item.tongSo),
        xuatTrongKy: Number(item.xuatTrongKy),
        haoHut: Number(item.haoHut),
        tonKhoCuoiKy: Number(item.tonKhoCuoiKy),
    };
}

function normalizeText(value: string | null | undefined) {
    return (value ?? '').trim().replace(/\s+/g, ' ');
}

function normalizeKeyText(value: string | null | undefined) {
    return normalizeText(value).toLocaleLowerCase('vi');
}

function createRegistrationGroupKey(item: {
    soDangKyLuuHanh: string | null;
    tenThuoc: string;
    hoatChat: string;
    nongDoHamLuong: string;
    donViTinh: string;
}) {
    const registrationNumber = normalizeText(item.soDangKyLuuHanh);

    if (registrationNumber) {
        return {
            groupKey: `REG:${registrationNumber.toLocaleUpperCase('vi')}`,
            soDangKyLuuHanh: registrationNumber,
        };
    }

    return {
        groupKey: [
            'NO_REG',
            normalizeKeyText(item.tenThuoc),
            normalizeKeyText(item.hoatChat),
            normalizeKeyText(item.nongDoHamLuong),
            normalizeKeyText(item.donViTinh),
        ].join('|'),
        soDangKyLuuHanh: '',
    };
}

function chooseDisplayValue(current: string, next: string | null | undefined) {
    return current || normalizeText(next);
}

export async function getMedicalInventorySummary(params?: {
    namBaoCao?: string | number;
    kyBaoCao?: string;
    trangThaiDuyet?: string;
    tab?: string;
}): Promise<MedicalInventorySummaryResult> {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
        return { success: false, message: 'Bạn không có quyền xem tổng hợp báo cáo.' };
    }

    try {
        const currentYear = new Date().getFullYear();
        const selectedPeriod = normalizePeriodFilter(params?.kyBaoCao);
        const selectedApproval = normalizeApprovalFilter(params?.trangThaiDuyet);
        const activeTab = normalizeTab(params?.tab);

        const submittedReportDates = await prisma.baoCaoCoSoKCB.findMany({
            where: { trangThai: 'SUBMITTED' },
            select: { denNgay: true },
            orderBy: { denNgay: 'desc' },
        });
        const availableYears = Array.from(
            new Set(submittedReportDates.map((item) => getReportYear(item.denNgay)))
        ).sort((left, right) => right - left);
        const fallbackYear = availableYears[0] ?? currentYear;
        const selectedYear = normalizeYear(params?.namBaoCao, fallbackYear);

        const where: Prisma.BaoCaoCoSoKCBWhereInput = {
            trangThai: 'SUBMITTED',
            denNgay: createYearRange(selectedYear),
            ...(selectedPeriod === 'ALL' ? {} : { kyBaoCao: selectedPeriod }),
            ...(selectedApproval === 'ALL' ? {} : { trangThaiDuyet: selectedApproval }),
        };

        const [reports, totalUnits] = await Promise.all([
            prisma.baoCaoCoSoKCB.findMany({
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
                    thuocTonKho: {
                        orderBy: { stt: 'asc' },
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

        const latestReports = Array.from(latestReportByUnit.values()).sort((left, right) => {
            const typeOrder = left.donVi.loaiDonVi.localeCompare(right.donVi.loaiDonVi, 'vi');
            if (typeOrder !== 0) return typeOrder;

            return left.donVi.tenDonVi.localeCompare(right.donVi.tenDonVi, 'vi');
        });

        const unitRows = latestReports.flatMap<MedicalInventoryUnitRow>((report) => (
            report.thuocTonKho.map((item) => ({
                ...getItemTotals(item),
                itemId: item.id,
                reportId: report.id,
                donViId: report.donViId,
                maDonVi: report.donVi.maDonVi,
                tenDonVi: report.donVi.tenDonVi,
                loaiDonVi: report.donVi.loaiDonVi,
                kyBaoCao: report.kyBaoCao,
                tuNgay: formatVietnameseDate(report.tuNgay),
                denNgay: formatVietnameseDate(report.denNgay),
                stt: item.stt,
                hoatChat: normalizeText(item.hoatChat),
                tenThuoc: normalizeText(item.tenThuoc),
                soDangKyLuuHanh: normalizeText(item.soDangKyLuuHanh),
                dangBaoChe: normalizeText(item.dangBaoChe),
                nongDoHamLuong: normalizeText(item.nongDoHamLuong),
                donViTinh: normalizeText(item.donViTinh),
                trangThaiDuyet: report.trangThaiDuyet,
            }))
        ));

        const unitTotals = unitRows.reduce<MedicalInventoryUnitTotals>(
            (totals, row) => {
                addInventoryTotals(totals, row);
                totals.medicineItemCount += 1;
                return totals;
            },
            {
                ...emptyUnitTotals(totalUnits),
                unitsSubmitted: latestReports.length,
            }
        );

        const registrationGroups = new Map<
            string,
            MedicalInventoryRegistrationRow & { unitMap: Map<string, { donViId: string; maDonVi: string; tenDonVi: string }> }
        >();

        for (const report of latestReports) {
            for (const item of report.thuocTonKho) {
                const { groupKey, soDangKyLuuHanh } = createRegistrationGroupKey(item);
                const existing = registrationGroups.get(groupKey);

                if (existing) {
                    addInventoryTotals(existing, getItemTotals(item));
                    existing.medicineItemCount += 1;
                    existing.unitMap.set(report.donViId, {
                        donViId: report.donViId,
                        maDonVi: report.donVi.maDonVi,
                        tenDonVi: report.donVi.tenDonVi,
                    });
                    existing.tenThuoc = chooseDisplayValue(existing.tenThuoc, item.tenThuoc);
                    existing.hoatChat = chooseDisplayValue(existing.hoatChat, item.hoatChat);
                    existing.nongDoHamLuong = chooseDisplayValue(existing.nongDoHamLuong, item.nongDoHamLuong);
                    existing.donViTinh = chooseDisplayValue(existing.donViTinh, item.donViTinh);
                    continue;
                }

                registrationGroups.set(groupKey, {
                    ...INVENTORY_ZERO,
                    groupKey,
                    soDangKyLuuHanh,
                    tenThuoc: normalizeText(item.tenThuoc),
                    hoatChat: normalizeText(item.hoatChat),
                    nongDoHamLuong: normalizeText(item.nongDoHamLuong),
                    donViTinh: normalizeText(item.donViTinh),
                    unitCount: 0,
                    medicineItemCount: 1,
                    units: [],
                    unitMap: new Map([
                        [
                            report.donViId,
                            {
                                donViId: report.donViId,
                                maDonVi: report.donVi.maDonVi,
                                tenDonVi: report.donVi.tenDonVi,
                            },
                        ],
                    ]),
                });
                addInventoryTotals(registrationGroups.get(groupKey)!, getItemTotals(item));
            }
        }

        const registrationRows = Array.from(registrationGroups.values())
            .map(({ unitMap, ...row }) => ({
                ...row,
                unitCount: unitMap.size,
                units: Array.from(unitMap.values()).sort((left, right) => (
                    left.tenDonVi.localeCompare(right.tenDonVi, 'vi')
                )),
            }))
            .sort((left, right) => {
                const registrationOrder = (left.soDangKyLuuHanh || 'ZZZ').localeCompare(
                    right.soDangKyLuuHanh || 'ZZZ',
                    'vi'
                );
                if (registrationOrder !== 0) return registrationOrder;

                const medicineOrder = left.tenThuoc.localeCompare(right.tenThuoc, 'vi');
                if (medicineOrder !== 0) return medicineOrder;

                return left.hoatChat.localeCompare(right.hoatChat, 'vi');
            });

        const registrationTotals = registrationRows.reduce<MedicalInventoryRegistrationTotals>(
            (totals, row) => {
                addInventoryTotals(totals, row);
                totals.medicineItemCount += row.medicineItemCount;
                return totals;
            },
            {
                ...emptyRegistrationTotals(),
                registrationGroupCount: registrationRows.length,
            }
        );

        return {
            success: true,
            selectedYear,
            selectedPeriod,
            selectedApproval,
            activeTab,
            availableYears: availableYears.includes(selectedYear)
                ? availableYears
                : [selectedYear, ...availableYears],
            unitRows,
            registrationRows,
            unitTotals,
            registrationTotals,
        };
    } catch (error) {
        console.error('Error creating medical inventory summary:', error);
        return { success: false, message: 'Lỗi khi tổng hợp báo cáo thuốc KSDB cơ sở khám chữa bệnh.' };
    }
}
