export const CHAT_LUONG_ROWS = [
    { key: 'mauLayKiemTra', stt: '1', chiTieu: 'Số mẫu lấy kiểm tra chất lượng', donViTinh: 'Số mẫu', valueType: 'count' },
    { key: 'mauKhongDat', stt: '2', chiTieu: 'Số mẫu không đạt tiêu chuẩn chất lượng', donViTinh: 'Số mẫu', valueType: 'count' },
    { key: 'viPhamMucDo1', stt: '2.1', chiTieu: 'Thuốc không đạt chất lượng vi phạm mức độ 1', donViTinh: 'Số mẫu', valueType: 'count' },
    { key: 'viPhamMucDo2', stt: '2.2', chiTieu: 'Thuốc không đạt chất lượng vi phạm mức độ 2', donViTinh: 'Số mẫu', valueType: 'count' },
    { key: 'viPhamMucDo3', stt: '2.3', chiTieu: 'Thuốc không đạt chất lượng vi phạm mức độ 3', donViTinh: 'Số mẫu', valueType: 'count' },
    { key: 'tyLeMauKhongDat', stt: '3', chiTieu: 'Tỷ lệ mẫu thuốc không đạt chất lượng trên tổng số mẫu lấy để kiểm tra chất lượng', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeViPhamMucDo1', stt: '3.1', chiTieu: 'Tỷ lệ thuốc không đạt chất lượng vi phạm mức độ 1', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeViPhamMucDo2', stt: '3.2', chiTieu: 'Thuốc không đạt chất lượng vi phạm mức độ 2', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeViPhamMucDo3', stt: '3.3', chiTieu: 'Thuốc không đạt chất lượng vi phạm mức độ 3', donViTinh: '%', valueType: 'percent' },
    { key: 'loThuocGia', stt: '4', chiTieu: 'Số lô thuốc giả phát hiện được', donViTinh: 'Lô', valueType: 'count' },
    { key: 'tyLeThuocGia', stt: '5', chiTieu: 'Tỷ lệ thuốc giả', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeThuocGiaTrongNuoc', stt: '5.1', chiTieu: 'Thuốc giả sản phẩm của các cơ sở sản xuất trong nước', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeThuocGiaNuocNgoai', stt: '5.2', chiTieu: 'Thuốc giả sản phẩm của các cơ sở sản xuất nước ngoài', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeThuocGiaKhongHoatChat', stt: '5.3', chiTieu: 'Thuốc giả không chứa hoạt chất', donViTinh: '%', valueType: 'percent' },
    { key: 'tyLeThuocGiaBaoBiNhanMac', stt: '5.4', chiTieu: 'Thuốc giả bao bì nhãn mác', donViTinh: '%', valueType: 'percent' },
] as const;

export const CHAT_LUONG_COLUMNS = [
    { key: 'tongSo', label: 'Tổng số', group: null },
    { key: 'thuocTong', label: 'Tổng', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocCoSoLoai1', label: 'Thuốc lấy tại cơ sở loại 1', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocCoSoLoai2', label: 'Thuốc lấy tại cơ sở loại 2', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocSanXuatTrongNuoc', label: 'Thuốc sản xuất trong nước', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocNhapKhau', label: 'Thuốc nhập khẩu', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocHoaDuocSinhPham', label: 'Thuốc hóa dược, sinh phẩm', group: 'Mẫu lấy là thuốc' },
    { key: 'thuocDuocLieu', label: 'Thuốc dược liệu', group: 'Mẫu lấy là thuốc' },
    { key: 'nguyenLieuLamThuoc', label: 'Mẫu lấy là nguyên liệu làm thuốc', group: null },
] as const;

export type ChatLuongRowKey = typeof CHAT_LUONG_ROWS[number]['key'];
export type ChatLuongColumnKey = typeof CHAT_LUONG_COLUMNS[number]['key'];
export type ChatLuongData = Record<ChatLuongRowKey, Record<ChatLuongColumnKey, number>>;

export function createEmptyChatLuongData(): ChatLuongData {
    return CHAT_LUONG_ROWS.reduce((rows, row) => {
        rows[row.key] = CHAT_LUONG_COLUMNS.reduce((columns, column) => {
            columns[column.key] = 0;
            return columns;
        }, {} as Record<ChatLuongColumnKey, number>);
        return rows;
    }, {} as ChatLuongData);
}

export function normalizeChatLuongData(value: unknown): ChatLuongData {
    const source = value && typeof value === 'object' ? value as Record<string, unknown> : {};
    const normalized = createEmptyChatLuongData();

    for (const row of CHAT_LUONG_ROWS) {
        const sourceRow = source[row.key];
        if (!sourceRow || typeof sourceRow !== 'object') continue;

        for (const column of CHAT_LUONG_COLUMNS) {
            const rawValue = (sourceRow as Record<string, unknown>)[column.key];
            const numericValue = typeof rawValue === 'number' ? rawValue : Number(rawValue);
            normalized[row.key][column.key] = Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : 0;
        }
    }

    return normalized;
}

export function calculatePercentage(numerator: number, denominator: number): number {
    if (!denominator) return 0;
    return Math.round((numerator / denominator) * 10000) / 100;
}

export function getSuggestedChatLuongPercentage(
    data: ChatLuongData,
    rowKey: ChatLuongRowKey,
    columnKey: ChatLuongColumnKey
): number | null {
    if (rowKey === 'tyLeMauKhongDat') {
        return calculatePercentage(data.mauKhongDat[columnKey], data.mauLayKiemTra[columnKey]);
    }
    if (rowKey === 'tyLeViPhamMucDo1') {
        return calculatePercentage(data.viPhamMucDo1[columnKey], data.mauLayKiemTra[columnKey]);
    }
    if (rowKey === 'tyLeViPhamMucDo2') {
        return calculatePercentage(data.viPhamMucDo2[columnKey], data.mauLayKiemTra[columnKey]);
    }
    if (rowKey === 'tyLeViPhamMucDo3') {
        return calculatePercentage(data.viPhamMucDo3[columnKey], data.mauLayKiemTra[columnKey]);
    }
    if (rowKey === 'tyLeThuocGia') {
        return calculatePercentage(data.loThuocGia[columnKey], data.mauLayKiemTra[columnKey]);
    }

    return null;
}
