'use server';

import { auth } from '@/auth';
import { normalizeChatLuongData } from '@/lib/bao-cao-chat-luong-thuoc';
import { prisma } from '@/lib/prisma';
import {
    isTT25DashboardTab,
    type ChatLuongDashboardRow,
    type ChatLuongTotals,
    type DashboardBaseRow,
    type GiaTriThuocDashboardRow,
    type GiaTriThuocTotals,
    type HeThongCungUngDashboardRow,
    type HeThongCungUngTotals,
    type NhanLucDashboardRow,
    type NhanLucTotals,
    type TT25DashboardFilterInput,
    type TT25DashboardFilterOptions,
    type TT25DashboardFilters,
    type TT25DashboardPeriod,
    type TT25DashboardResult,
    type ThuocTrongNuocDashboardRow,
    type ThuocTrongNuocTotals,
} from '@/lib/tt25-dashboard';
import type { DonVi, Prisma } from '@prisma/client';

const REPORT_STATUS_FILTER = {
    trangThai: 'SUBMITTED',
    trangThaiDuyet: 'APPROVED',
} as const;

const QUALITY_BREAKDOWN_KEYS = [
    'thuocTong',
    'thuocCoSoLoai1',
    'thuocCoSoLoai2',
    'thuocSanXuatTrongNuoc',
    'thuocNhapKhau',
    'thuocHoaDuocSinhPham',
    'thuocDuocLieu',
    'nguyenLieuLamThuoc',
] as const;

function serializeDate(value: Date | null | undefined) {
    return value ? value.toISOString() : null;
}

function getYearRange(year: number) {
    return {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1)),
    };
}

function normalizePeriod(value: string | undefined): TT25DashboardPeriod {
    return value === 'KY_1' || value === 'KY_2' ? value : 'ALL';
}

function getBaseRow(unit: DonVi): DashboardBaseRow {
    return {
        donViId: unit.id,
        maDonVi: unit.maDonVi,
        tenDonVi: unit.tenDonVi,
        loaiDonVi: unit.loaiDonVi || 'Chưa phân loại',
        nhomTuChu: unit.nhomTuChu || 'Chưa phân nhóm',
        reportId: null,
        reportDate: null,
    };
}

function getCoverage(totalUnits: number, unitsWithData: number) {
    return {
        totalUnits,
        unitsWithData,
        unitsWithoutData: Math.max(totalUnits - unitsWithData, 0),
        completionRate: totalUnits > 0 ? (unitsWithData / totalUnits) * 100 : 0,
    };
}

function getLastUpdated(rows: Array<{ reportDate: string | null }>) {
    const dates = rows
        .map((row) => row.reportDate)
        .filter((value): value is string => Boolean(value))
        .sort((left, right) => right.localeCompare(left));
    return dates[0] ?? null;
}

function latestByUnit<T extends { donViId: string }>(reports: T[]) {
    const result = new Map<string, T>();
    for (const report of reports) {
        if (!result.has(report.donViId)) result.set(report.donViId, report);
    }
    return result;
}

async function getFilterOptions() {
    const [units, nhanLucYears, giaTriDates, thuocTrongNuocDates, supplyDates, qualityDates] = await Promise.all([
        prisma.donVi.findMany({ orderBy: [{ loaiDonVi: 'asc' }, { tenDonVi: 'asc' }] }),
        prisma.baoCaoNhanLucDLS.findMany({
            where: REPORT_STATUS_FILTER,
            distinct: ['namBaoCao'],
            select: { namBaoCao: true },
        }),
        prisma.baoCaoGiaTriThuoc.findMany({ where: REPORT_STATUS_FILTER, select: { denNgay: true } }),
        prisma.baoCaoThuocTrongNuoc.findMany({ where: REPORT_STATUS_FILTER, select: { denNgay: true } }),
        prisma.baoCaoHeThongCungUng.findMany({ where: REPORT_STATUS_FILTER, select: { ngayBaoCao: true } }),
        prisma.baoCaoChatLuongThuocNguyenLieu.findMany({ where: REPORT_STATUS_FILTER, select: { denNgay: true } }),
    ]);

    const years = new Set<number>(nhanLucYears.map((item) => item.namBaoCao));
    for (const item of giaTriDates) years.add(item.denNgay.getUTCFullYear());
    for (const item of thuocTrongNuocDates) years.add(item.denNgay.getUTCFullYear());
    for (const item of supplyDates) years.add(item.ngayBaoCao.getUTCFullYear());
    for (const item of qualityDates) years.add(item.denNgay.getUTCFullYear());

    const options: TT25DashboardFilterOptions = {
        years: Array.from(years).sort((left, right) => right - left),
        unitTypes: Array.from(new Set(units.map((unit) => unit.loaiDonVi).filter(Boolean))).sort(),
        autonomyGroups: Array.from(new Set(units.map((unit) => unit.nhomTuChu).filter((value): value is string => Boolean(value)))).sort(),
        units: units.map((unit) => ({
            id: unit.id,
            code: unit.maDonVi,
            name: unit.tenDonVi,
            unitType: unit.loaiDonVi || 'Chưa phân loại',
            autonomyGroup: unit.nhomTuChu || 'Chưa phân nhóm',
        })),
    };

    return { units, options };
}

function normalizeFilters(input: TT25DashboardFilterInput, options: TT25DashboardFilterOptions): TT25DashboardFilters {
    const currentYear = new Date().getFullYear();
    const requestedYear = Number(input.namBaoCao);
    const namBaoCao = Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= 2200
        ? requestedYear
        : options.years[0] ?? currentYear;

    const tab = isTT25DashboardTab(input.tab) ? input.tab : 'nhan-luc-dls';
    const supportsPeriod = tab === 'gia-tri-thuoc' || tab === 'thuoc-trong-nuoc' || tab === 'chat-luong-thuoc-nguyen-lieu';
    const loaiDonVi = options.unitTypes.includes(input.loaiDonVi || '') ? input.loaiDonVi || '' : '';
    const nhomTuChu = options.autonomyGroups.includes(input.nhomTuChu || '') ? input.nhomTuChu || '' : '';
    const donViId = options.units.some((unit) => unit.id === input.donViId) ? input.donViId || '' : '';

    return {
        tab,
        namBaoCao,
        kyBaoCao: supportsPeriod ? normalizePeriod(input.kyBaoCao) : 'ALL',
        loaiDonVi,
        nhomTuChu,
        donViId,
    };
}

function getUnitWhere(filters: TT25DashboardFilters): Prisma.DonViWhereInput {
    return {
        ...(filters.loaiDonVi ? { loaiDonVi: filters.loaiDonVi } : {}),
        ...(filters.nhomTuChu ? { nhomTuChu: filters.nhomTuChu } : {}),
        ...(filters.donViId ? { id: filters.donViId } : {}),
    };
}

function withSelectedYear(options: TT25DashboardFilterOptions, selectedYear: number): TT25DashboardFilterOptions {
    return options.years.includes(selectedYear)
        ? options
        : { ...options, years: [selectedYear, ...options.years].sort((left, right) => right - left) };
}

async function getNhanLucData(units: DonVi[], filters: TT25DashboardFilters, options: TT25DashboardFilterOptions): Promise<TT25DashboardResult> {
    const reports = units.length === 0 ? [] : await prisma.baoCaoNhanLucDLS.findMany({
        where: {
            ...REPORT_STATUS_FILTER,
            namBaoCao: filters.namBaoCao,
            donViId: { in: units.map((unit) => unit.id) },
        },
        orderBy: [{ ngayBaoCao: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    });
    const reportMap = latestByUnit(reports);

    const rows: NhanLucDashboardRow[] = units.map((unit) => {
        const report = reportMap.get(unit.id);
        const base = getBaseRow(unit);
        if (!report) return { ...base, sauDaiHoc: 0, daiHocDuoc: 0, kiemNhiem: 0, coChungChi: 0, report: null };
        return {
            ...base,
            reportId: report.id,
            reportDate: serializeDate(report.updatedAt),
            sauDaiHoc: report.sauDaiHoc,
            daiHocDuoc: report.daiHocDuoc,
            kiemNhiem: report.soLuongKiemNhiem,
            coChungChi: report.soLuongCoChungChi,
            report: {
                id: report.id,
                namBaoCao: report.namBaoCao,
                ngayBaoCao: report.ngayBaoCao.toISOString(),
                sauDaiHoc: report.sauDaiHoc,
                daiHocDuoc: report.daiHocDuoc,
                khac: report.khac,
                soLuongKiemNhiem: report.soLuongKiemNhiem,
                soLuongCoChungChi: report.soLuongCoChungChi,
                tenTepDinhKem: report.tenTepDinhKem,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: serializeDate(report.ngayDuyet),
                createdAt: report.createdAt.toISOString(),
                donVi: { tenDonVi: unit.tenDonVi },
            },
        };
    });

    const totals = rows.reduce<NhanLucTotals>((sum, row) => ({
        sauDaiHoc: sum.sauDaiHoc + row.sauDaiHoc,
        daiHocDuoc: sum.daiHocDuoc + row.daiHocDuoc,
        kiemNhiem: sum.kiemNhiem + row.kiemNhiem,
        coChungChi: sum.coChungChi + row.coChungChi,
    }), { sauDaiHoc: 0, daiHocDuoc: 0, kiemNhiem: 0, coChungChi: 0 });

    return {
        tab: 'nhan-luc-dls', filters, options, rows, totals,
        coverage: getCoverage(units.length, reportMap.size), lastUpdated: getLastUpdated(rows),
    };
}

async function getGiaTriThuocData(units: DonVi[], filters: TT25DashboardFilters, options: TT25DashboardFilterOptions): Promise<TT25DashboardResult> {
    const reports = units.length === 0 ? [] : await prisma.baoCaoGiaTriThuoc.findMany({
        where: {
            ...REPORT_STATUS_FILTER,
            donViId: { in: units.map((unit) => unit.id) },
            denNgay: getYearRange(filters.namBaoCao),
            ...(filters.kyBaoCao === 'ALL' ? {} : { kyBaoCao: filters.kyBaoCao }),
        },
        orderBy: [{ denNgay: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    });
    const reportMap = latestByUnit(reports);
    const rows: GiaTriThuocDashboardRow[] = units.map((unit) => {
        const report = reportMap.get(unit.id);
        const base = getBaseRow(unit);
        if (!report) return {
            ...base, kyBaoCao: '', tongGiaTriSuDung: 0, thuocBietDuocGoc: 0, thuocGeneric: 0,
            thuocDuocLieu: 0, khangSinh: 0, vacXin: 0, sinhPham: 0, thuocPhongXa: 0,
            giaTriBHYT: 0, giaTriVienTro: 0, report: null,
        };
        return {
            ...base,
            reportId: report.id,
            reportDate: serializeDate(report.updatedAt),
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
            report: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                tongGiaTriSuDung: report.tongGiaTriSuDung.toString(),
                thuocBietDuocGoc: report.thuocBietDuocGoc.toString(),
                thuocGeneric: report.thuocGeneric.toString(),
                thuocDuocLieu: report.thuocDuocLieu.toString(),
                khangSinh: report.khangSinh.toString(),
                vacXin: report.vacXin.toString(),
                sinhPham: report.sinhPham.toString(),
                thuocPhongXa: report.thuocPhongXa.toString(),
                giaTriBHYT: report.giaTriBHYT.toString(),
                giaTriVienTro: report.giaTriVienTro.toString(),
                tenTepDinhKem: report.tenTepDinhKem,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: serializeDate(report.ngayDuyet),
                createdAt: report.createdAt.toISOString(),
                donVi: { tenDonVi: unit.tenDonVi },
            },
        };
    });
    const zero: GiaTriThuocTotals = {
        tongGiaTriSuDung: 0, thuocBietDuocGoc: 0, thuocGeneric: 0, thuocDuocLieu: 0,
        khangSinh: 0, vacXin: 0, sinhPham: 0, thuocPhongXa: 0, giaTriBHYT: 0, giaTriVienTro: 0,
    };
    const totals = rows.reduce<GiaTriThuocTotals>((sum, row) => {
        for (const key of Object.keys(zero) as Array<keyof GiaTriThuocTotals>) sum[key] += row[key];
        return sum;
    }, { ...zero });
    return {
        tab: 'gia-tri-thuoc', filters, options, rows, totals,
        coverage: getCoverage(units.length, reportMap.size), lastUpdated: getLastUpdated(rows),
    };
}

async function getThuocTrongNuocData(units: DonVi[], filters: TT25DashboardFilters, options: TT25DashboardFilterOptions): Promise<TT25DashboardResult> {
    const reports = units.length === 0 ? [] : await prisma.baoCaoThuocTrongNuoc.findMany({
        where: {
            ...REPORT_STATUS_FILTER,
            donViId: { in: units.map((unit) => unit.id) },
            denNgay: getYearRange(filters.namBaoCao),
            ...(filters.kyBaoCao === 'ALL' ? {} : { kyBaoCao: filters.kyBaoCao }),
        },
        orderBy: [{ denNgay: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    });
    const reportMap = latestByUnit(reports);
    const rows: ThuocTrongNuocDashboardRow[] = units.map((unit) => {
        const report = reportMap.get(unit.id);
        const base = getBaseRow(unit);
        if (!report) return {
            ...base, kyBaoCao: '', soLuongThuocTrungThau: 0, soLuongThuocTrongNuocTrungThau: 0,
            tyLeMathangThuocTrongNuoc: 0, tongSoTienThuoc: 0, tongSoTienThuocTrongNuoc: 0,
            tyLeGiaTriThuocTrongNuoc: 0, report: null,
        };
        return {
            ...base,
            reportId: report.id,
            reportDate: serializeDate(report.updatedAt),
            kyBaoCao: report.kyBaoCao,
            soLuongThuocTrungThau: report.soLuongThuocTrungThau,
            soLuongThuocTrongNuocTrungThau: report.soLuongThuocTrongNuocTrungThau,
            tyLeMathangThuocTrongNuoc: report.soLuongThuocTrungThau > 0
                ? (report.soLuongThuocTrongNuocTrungThau / report.soLuongThuocTrungThau) * 100 : 0,
            tongSoTienThuoc: Number(report.tongSoTienThuoc),
            tongSoTienThuocTrongNuoc: Number(report.tongSoTienThuocTrongNuoc),
            tyLeGiaTriThuocTrongNuoc: Number(report.tongSoTienThuoc) > 0
                ? (Number(report.tongSoTienThuocTrongNuoc) / Number(report.tongSoTienThuoc)) * 100 : 0,
            report: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                soLuongThuocTrungThau: report.soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau: report.soLuongThuocTrongNuocTrungThau,
                tyLeMathangThuocTrongNuoc: report.tyLeMathangThuocTrongNuoc,
                tongSoTienThuoc: report.tongSoTienThuoc.toString(),
                tongSoTienThuocTrongNuoc: report.tongSoTienThuocTrongNuoc.toString(),
                tyLeGiaTriThuocTrongNuoc: report.tyLeGiaTriThuocTrongNuoc,
                tenTepDinhKem: report.tenTepDinhKem,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: serializeDate(report.ngayDuyet),
                createdAt: report.createdAt.toISOString(),
                donVi: { tenDonVi: unit.tenDonVi },
            },
        };
    });
    const aggregate = rows.reduce((sum, row) => ({
        soLuongThuocTrungThau: sum.soLuongThuocTrungThau + row.soLuongThuocTrungThau,
        soLuongThuocTrongNuocTrungThau: sum.soLuongThuocTrongNuocTrungThau + row.soLuongThuocTrongNuocTrungThau,
        tongSoTienThuoc: sum.tongSoTienThuoc + row.tongSoTienThuoc,
        tongSoTienThuocTrongNuoc: sum.tongSoTienThuocTrongNuoc + row.tongSoTienThuocTrongNuoc,
    }), { soLuongThuocTrungThau: 0, soLuongThuocTrongNuocTrungThau: 0, tongSoTienThuoc: 0, tongSoTienThuocTrongNuoc: 0 });
    const totals: ThuocTrongNuocTotals = {
        ...aggregate,
        tyLeMathangThuocTrongNuoc: aggregate.soLuongThuocTrungThau > 0
            ? (aggregate.soLuongThuocTrongNuocTrungThau / aggregate.soLuongThuocTrungThau) * 100 : 0,
        tyLeGiaTriThuocTrongNuoc: aggregate.tongSoTienThuoc > 0
            ? (aggregate.tongSoTienThuocTrongNuoc / aggregate.tongSoTienThuoc) * 100 : 0,
    };
    return {
        tab: 'thuoc-trong-nuoc', filters, options, rows, totals,
        coverage: getCoverage(units.length, reportMap.size), lastUpdated: getLastUpdated(rows),
    };
}

async function getHeThongCungUngData(units: DonVi[], filters: TT25DashboardFilters, options: TT25DashboardFilterOptions): Promise<TT25DashboardResult> {
    const reports = units.length === 0 ? [] : await prisma.baoCaoHeThongCungUng.findMany({
        where: {
            ...REPORT_STATUS_FILTER,
            donViId: { in: units.map((unit) => unit.id) },
            ngayBaoCao: getYearRange(filters.namBaoCao),
        },
        orderBy: [{ ngayBaoCao: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    });
    const reportMap = latestByUnit(reports);
    const rows: HeThongCungUngDashboardRow[] = units.map((unit) => {
        const report = reportMap.get(unit.id);
        const base = getBaseRow(unit);
        const empty = {
            soCoSoBanBuon: 0, tongSoCoSoBanLe: 0, soNhaThuoc: 0, soQuayThuoc: 0, soTuThuoc: 0,
            soCoSoBanLeTren10kDan: 0, soCoSoSanXuatMyPham: 0, soPhieuCongBo: 0, giaTriMyPham: 0,
            tienSyDuocCK2: 0, thacSyDuocCK1: 0, duocSyDaiHoc: 0, duocSyTrungCapKyThuat: 0,
            duocTa: 0, duocSyDHTren10kDan: 0,
        };
        if (!report) return { ...base, ...empty, report: null };
        return {
            ...base,
            reportId: report.id,
            reportDate: serializeDate(report.updatedAt),
            soCoSoBanBuon: report.soCoSoBanBuon,
            tongSoCoSoBanLe: report.tongSoCoSoBanLe,
            soNhaThuoc: report.soNhaThuoc,
            soQuayThuoc: report.soQuayThuoc,
            soTuThuoc: report.soTuThuoc,
            soCoSoBanLeTren10kDan: report.soCoSoBanLeTren10kDan,
            soCoSoSanXuatMyPham: report.soCoSoSanXuatMyPham,
            soPhieuCongBo: report.soPhieuCongBo,
            giaTriMyPham: Number(report.giaTriMyPham),
            tienSyDuocCK2: report.tienSyDuocCK2,
            thacSyDuocCK1: report.thacSyDuocCK1,
            duocSyDaiHoc: report.duocSyDaiHoc,
            duocSyTrungCapKyThuat: report.duocSyTrungCapKyThuat,
            duocTa: report.duocTa,
            duocSyDHTren10kDan: report.duocSyDHTren10kDan,
            report: {
                id: report.id,
                soLuongTinhDenNgay: report.soLuongTinhDenNgay.toISOString(),
                ngayBaoCao: report.ngayBaoCao.toISOString(),
                soCoSoBanBuon: report.soCoSoBanBuon,
                tongSoCoSoBanLe: report.tongSoCoSoBanLe,
                soNhaThuoc: report.soNhaThuoc,
                soQuayThuoc: report.soQuayThuoc,
                soTuThuoc: report.soTuThuoc,
                soCoSoBanLeTren10kDan: report.soCoSoBanLeTren10kDan,
                soCoSoSanXuatMyPham: report.soCoSoSanXuatMyPham,
                soPhieuCongBo: report.soPhieuCongBo,
                giaTriMyPham: report.giaTriMyPham.toString(),
                tienSyDuocCK2: report.tienSyDuocCK2,
                thacSyDuocCK1: report.thacSyDuocCK1,
                duocSyDaiHoc: report.duocSyDaiHoc,
                duocSyTrungCapKyThuat: report.duocSyTrungCapKyThuat,
                duocTa: report.duocTa,
                duocSyDHTren10kDan: report.duocSyDHTren10kDan,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                createdAt: report.createdAt.toISOString(),
                donVi: { tenDonVi: unit.tenDonVi },
            },
        };
    });
    const dataRows = rows.filter((row) => row.reportId);
    const zero = {
        soCoSoBanBuon: 0, tongSoCoSoBanLe: 0, soNhaThuoc: 0, soQuayThuoc: 0, soTuThuoc: 0,
        soCoSoBanLeTren10kDan: 0, soCoSoSanXuatMyPham: 0, soPhieuCongBo: 0, giaTriMyPham: 0,
        tienSyDuocCK2: 0, thacSyDuocCK1: 0, duocSyDaiHoc: 0, duocSyTrungCapKyThuat: 0,
        duocTa: 0, duocSyDHTren10kDan: 0,
    };
    const sums = dataRows.reduce((sum, row) => {
        for (const key of Object.keys(zero) as Array<keyof typeof zero>) sum[key] += row[key];
        return sum;
    }, { ...zero });
    const totals: HeThongCungUngTotals = {
        ...sums,
        avgSoCoSoBanLeTren10kDan: dataRows.length ? sums.soCoSoBanLeTren10kDan / dataRows.length : 0,
        avgDuocSyDHTren10kDan: dataRows.length ? sums.duocSyDHTren10kDan / dataRows.length : 0,
    };
    return {
        tab: 'he-thong-cung-ung', filters, options, rows, totals,
        coverage: getCoverage(units.length, reportMap.size), lastUpdated: getLastUpdated(rows),
    };
}

async function getChatLuongData(units: DonVi[], filters: TT25DashboardFilters, options: TT25DashboardFilterOptions): Promise<TT25DashboardResult> {
    const reports = units.length === 0 ? [] : await prisma.baoCaoChatLuongThuocNguyenLieu.findMany({
        where: {
            ...REPORT_STATUS_FILTER,
            donViId: { in: units.map((unit) => unit.id) },
            denNgay: getYearRange(filters.namBaoCao),
            ...(filters.kyBaoCao === 'ALL' ? {} : { kyBaoCao: filters.kyBaoCao }),
        },
        orderBy: [{ denNgay: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    });
    const reportMap = latestByUnit(reports);
    const rows: ChatLuongDashboardRow[] = units.map((unit) => {
        const report = reportMap.get(unit.id);
        const base = getBaseRow(unit);
        const emptyBreakdown = Object.fromEntries(QUALITY_BREAKDOWN_KEYS.map((key) => [key, 0]));
        if (!report) return {
            ...base, kyBaoCao: '', mauLayKiemTra: 0, mauKhongDat: 0, tyLeMauKhongDat: 0,
            viPhamMucDo1: 0, viPhamMucDo2: 0, viPhamMucDo3: 0, loThuocGia: 0,
            sampleBreakdown: emptyBreakdown, report: null,
        };
        const data = normalizeChatLuongData(report.duLieu);
        const mauLayKiemTra = data.mauLayKiemTra.tongSo;
        const mauKhongDat = data.mauKhongDat.tongSo;
        return {
            ...base,
            reportId: report.id,
            reportDate: serializeDate(report.updatedAt),
            kyBaoCao: report.kyBaoCao,
            mauLayKiemTra,
            mauKhongDat,
            tyLeMauKhongDat: mauLayKiemTra > 0 ? (mauKhongDat / mauLayKiemTra) * 100 : 0,
            viPhamMucDo1: data.viPhamMucDo1.tongSo,
            viPhamMucDo2: data.viPhamMucDo2.tongSo,
            viPhamMucDo3: data.viPhamMucDo3.tongSo,
            loThuocGia: data.loThuocGia.tongSo,
            sampleBreakdown: Object.fromEntries(QUALITY_BREAKDOWN_KEYS.map((key) => [key, data.mauLayKiemTra[key]])),
            report: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                duLieu: data,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: serializeDate(report.ngayDuyet),
                createdAt: report.createdAt.toISOString(),
                donVi: { tenDonVi: unit.tenDonVi },
            },
        };
    });
    const sampleBreakdown = Object.fromEntries(QUALITY_BREAKDOWN_KEYS.map((key) => [key, 0]));
    const aggregate = rows.reduce((sum, row) => {
        sum.mauLayKiemTra += row.mauLayKiemTra;
        sum.mauKhongDat += row.mauKhongDat;
        sum.viPhamMucDo1 += row.viPhamMucDo1;
        sum.viPhamMucDo2 += row.viPhamMucDo2;
        sum.viPhamMucDo3 += row.viPhamMucDo3;
        sum.loThuocGia += row.loThuocGia;
        for (const key of QUALITY_BREAKDOWN_KEYS) sum.sampleBreakdown[key] += row.sampleBreakdown[key] || 0;
        return sum;
    }, { mauLayKiemTra: 0, mauKhongDat: 0, viPhamMucDo1: 0, viPhamMucDo2: 0, viPhamMucDo3: 0, loThuocGia: 0, sampleBreakdown });
    const totals: ChatLuongTotals = {
        ...aggregate,
        tyLeMauKhongDat: aggregate.mauLayKiemTra > 0 ? (aggregate.mauKhongDat / aggregate.mauLayKiemTra) * 100 : 0,
    };
    return {
        tab: 'chat-luong-thuoc-nguyen-lieu', filters, options, rows, totals,
        coverage: getCoverage(units.length, reportMap.size), lastUpdated: getLastUpdated(rows),
    };
}

export async function getTT25DashboardData(input: TT25DashboardFilterInput = {}): Promise<TT25DashboardResult | { error: string }> {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        const { options: rawOptions } = await getFilterOptions();
        const filters = normalizeFilters(input, rawOptions);
        const options = withSelectedYear(rawOptions, filters.namBaoCao);
        const units = await prisma.donVi.findMany({
            where: getUnitWhere(filters),
            orderBy: [{ loaiDonVi: 'asc' }, { tenDonVi: 'asc' }],
        });

        if (filters.tab === 'gia-tri-thuoc') return getGiaTriThuocData(units, filters, options);
        if (filters.tab === 'thuoc-trong-nuoc') return getThuocTrongNuocData(units, filters, options);
        if (filters.tab === 'he-thong-cung-ung') return getHeThongCungUngData(units, filters, options);
        if (filters.tab === 'chat-luong-thuoc-nguyen-lieu') return getChatLuongData(units, filters, options);
        return getNhanLucData(units, filters, options);
    } catch (error) {
        console.error('Error fetching TT25 dashboard data:', error);
        return { error: 'Không thể tải dữ liệu dashboard.' };
    }
}
