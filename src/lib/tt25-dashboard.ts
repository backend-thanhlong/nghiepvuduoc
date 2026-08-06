import type { ChatLuongData } from '@/lib/bao-cao-chat-luong-thuoc';

export const TT25_DASHBOARD_TABS = [
    'nhan-luc-dls',
    'gia-tri-thuoc',
    'thuoc-trong-nuoc',
    'he-thong-cung-ung',
    'chat-luong-thuoc-nguyen-lieu',
] as const;

export type TT25DashboardTab = typeof TT25_DASHBOARD_TABS[number];
export type TT25DashboardPeriod = 'ALL' | 'KY_1' | 'KY_2';

export type TT25DashboardFilters = {
    tab: TT25DashboardTab;
    namBaoCao: number;
    kyBaoCao: TT25DashboardPeriod;
    loaiDonVi: string;
    nhomTuChu: string;
    donViId: string;
};

export type TT25DashboardFilterInput = Partial<Record<
    'tab' | 'namBaoCao' | 'kyBaoCao' | 'loaiDonVi' | 'nhomTuChu' | 'donViId',
    string | undefined
>>;

export type TT25DashboardFilterOptions = {
    years: number[];
    unitTypes: string[];
    autonomyGroups: string[];
    units: Array<{
        id: string;
        code: string;
        name: string;
        unitType: string;
        autonomyGroup: string;
    }>;
};

export type TT25DashboardCoverage = {
    totalUnits: number;
    unitsWithData: number;
    unitsWithoutData: number;
    completionRate: number;
};

export type DashboardBaseRow = {
    donViId: string;
    maDonVi: string;
    tenDonVi: string;
    loaiDonVi: string;
    nhomTuChu: string;
    reportId: string | null;
    reportDate: string | null;
};

export type NhanLucReportDetail = {
    id: string;
    namBaoCao: number;
    ngayBaoCao: string;
    sauDaiHoc: number;
    daiHocDuoc: number;
    khac: string | null;
    soLuongKiemNhiem: number;
    soLuongCoChungChi: number;
    tenTepDinhKem: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi: string | null;
    ngayDuyet: string | null;
    createdAt: string;
    donVi: { tenDonVi: string };
};

export type NhanLucDashboardRow = DashboardBaseRow & {
    sauDaiHoc: number;
    daiHocDuoc: number;
    kiemNhiem: number;
    coChungChi: number;
    report: NhanLucReportDetail | null;
};

export type GiaTriThuocReportDetail = {
    id: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    tongGiaTriSuDung: string;
    thuocBietDuocGoc: string;
    thuocGeneric: string;
    thuocDuocLieu: string;
    khangSinh: string;
    vacXin: string;
    sinhPham: string;
    thuocPhongXa: string;
    giaTriBHYT: string;
    giaTriVienTro: string;
    tenTepDinhKem: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi: string | null;
    ngayDuyet: string | null;
    createdAt: string;
    donVi: { tenDonVi: string };
};

export type GiaTriThuocDashboardRow = DashboardBaseRow & {
    kyBaoCao: string;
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
    report: GiaTriThuocReportDetail | null;
};

export type ThuocTrongNuocReportDetail = {
    id: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    soLuongThuocTrungThau: number;
    soLuongThuocTrongNuocTrungThau: number;
    tyLeMathangThuocTrongNuoc: number;
    tongSoTienThuoc: string;
    tongSoTienThuocTrongNuoc: string;
    tyLeGiaTriThuocTrongNuoc: number;
    tenTepDinhKem: string | null;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi: string | null;
    ngayDuyet: string | null;
    createdAt: string;
    donVi: { tenDonVi: string };
};

export type ThuocTrongNuocDashboardRow = DashboardBaseRow & {
    kyBaoCao: string;
    soLuongThuocTrungThau: number;
    soLuongThuocTrongNuocTrungThau: number;
    tyLeMathangThuocTrongNuoc: number;
    tongSoTienThuoc: number;
    tongSoTienThuocTrongNuoc: number;
    tyLeGiaTriThuocTrongNuoc: number;
    report: ThuocTrongNuocReportDetail | null;
};

export type HeThongCungUngReportDetail = {
    id: string;
    soLuongTinhDenNgay: string;
    ngayBaoCao: string;
    soCoSoBanBuon: number;
    tongSoCoSoBanLe: number;
    soNhaThuoc: number;
    soQuayThuoc: number;
    soTuThuoc: number;
    soCoSoBanLeTren10kDan: number;
    soCoSoSanXuatMyPham: number;
    soPhieuCongBo: number;
    giaTriMyPham: string;
    tienSyDuocCK2: number;
    thacSyDuocCK1: number;
    duocSyDaiHoc: number;
    duocSyTrungCapKyThuat: number;
    duocTa: number;
    duocSyDHTren10kDan: number;
    trangThai: string;
    trangThaiDuyet: string;
    createdAt: string;
    donVi: { tenDonVi: string };
};

export type HeThongCungUngDashboardRow = DashboardBaseRow & {
    soCoSoBanBuon: number;
    tongSoCoSoBanLe: number;
    soNhaThuoc: number;
    soQuayThuoc: number;
    soTuThuoc: number;
    soCoSoBanLeTren10kDan: number;
    soCoSoSanXuatMyPham: number;
    soPhieuCongBo: number;
    giaTriMyPham: number;
    tienSyDuocCK2: number;
    thacSyDuocCK1: number;
    duocSyDaiHoc: number;
    duocSyTrungCapKyThuat: number;
    duocTa: number;
    duocSyDHTren10kDan: number;
    report: HeThongCungUngReportDetail | null;
};

export type ChatLuongReportDetail = {
    id: string;
    kyBaoCao: string;
    tuNgay: string;
    denNgay: string;
    duLieu: ChatLuongData;
    trangThai: string;
    trangThaiDuyet: string;
    lyDoTuChoi: string | null;
    ngayDuyet: string | null;
    createdAt: string;
    donVi: { tenDonVi: string };
};

export type ChatLuongDashboardRow = DashboardBaseRow & {
    kyBaoCao: string;
    mauLayKiemTra: number;
    mauKhongDat: number;
    tyLeMauKhongDat: number;
    viPhamMucDo1: number;
    viPhamMucDo2: number;
    viPhamMucDo3: number;
    loThuocGia: number;
    sampleBreakdown: Record<string, number>;
    report: ChatLuongReportDetail | null;
};

export type NhanLucTotals = Omit<NhanLucDashboardRow, keyof DashboardBaseRow | 'report'>;
export type GiaTriThuocTotals = Omit<GiaTriThuocDashboardRow, keyof DashboardBaseRow | 'report' | 'kyBaoCao'>;
export type ThuocTrongNuocTotals = Omit<ThuocTrongNuocDashboardRow, keyof DashboardBaseRow | 'report' | 'kyBaoCao'>;
export type HeThongCungUngTotals = Omit<HeThongCungUngDashboardRow, keyof DashboardBaseRow | 'report'> & {
    avgSoCoSoBanLeTren10kDan: number;
    avgDuocSyDHTren10kDan: number;
};
export type ChatLuongTotals = Omit<ChatLuongDashboardRow, keyof DashboardBaseRow | 'report' | 'kyBaoCao' | 'sampleBreakdown'> & {
    sampleBreakdown: Record<string, number>;
};

type DashboardResultBase = {
    filters: TT25DashboardFilters;
    options: TT25DashboardFilterOptions;
    coverage: TT25DashboardCoverage;
    lastUpdated: string | null;
};

export type TT25DashboardResult =
    | (DashboardResultBase & { tab: 'nhan-luc-dls'; rows: NhanLucDashboardRow[]; totals: NhanLucTotals })
    | (DashboardResultBase & { tab: 'gia-tri-thuoc'; rows: GiaTriThuocDashboardRow[]; totals: GiaTriThuocTotals })
    | (DashboardResultBase & { tab: 'thuoc-trong-nuoc'; rows: ThuocTrongNuocDashboardRow[]; totals: ThuocTrongNuocTotals })
    | (DashboardResultBase & { tab: 'he-thong-cung-ung'; rows: HeThongCungUngDashboardRow[]; totals: HeThongCungUngTotals })
    | (DashboardResultBase & { tab: 'chat-luong-thuoc-nguyen-lieu'; rows: ChatLuongDashboardRow[]; totals: ChatLuongTotals });

export function isTT25DashboardTab(value: string | undefined): value is TT25DashboardTab {
    return TT25_DASHBOARD_TABS.includes(value as TT25DashboardTab);
}
