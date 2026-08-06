'use client';

import { FormEvent, useRef, useState, useTransition } from 'react';
import {
    CHAT_LUONG_COLUMNS,
    CHAT_LUONG_ROWS,
    createEmptyChatLuongData,
    getSuggestedChatLuongPercentage,
    normalizeChatLuongData,
    type ChatLuongColumnKey,
    type ChatLuongData,
    type ChatLuongRowKey,
} from '@/lib/bao-cao-chat-luong-thuoc';
import {
    createBaoCaoChatLuongThuocNguyenLieu,
    updateBaoCaoChatLuongThuocNguyenLieu,
} from '@/lib/actions/bao-cao';

type ChatLuongThuocNguyenLieuFormProps = {
    donViTen?: string;
    report?: {
        id: string;
        kyBaoCao: string;
        tuNgay: Date | string;
        denNgay: Date | string;
        duLieu: unknown;
    };
};

function formatDateInput(value: Date | string) {
    return new Date(value).toISOString().split('T')[0];
}

function createInitialData(report?: ChatLuongThuocNguyenLieuFormProps['report']) {
    return report ? normalizeChatLuongData(report.duLieu) : createEmptyChatLuongData();
}

function updateCell(
    data: ChatLuongData,
    rowKey: ChatLuongRowKey,
    columnKey: ChatLuongColumnKey,
    value: number
): ChatLuongData {
    return {
        ...data,
        [rowKey]: {
            ...data[rowKey],
            [columnKey]: value,
        },
    };
}

export default function ChatLuongThuocNguyenLieuForm({ donViTen, report }: ChatLuongThuocNguyenLieuFormProps) {
    const isEdit = Boolean(report);
    const formRef = useRef<HTMLFormElement>(null);
    const [isPending, startTransition] = useTransition();
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const [data, setData] = useState<ChatLuongData>(() => createInitialData(report));

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set('duLieu', JSON.stringify(data));

        startTransition(async () => {
            const result = report
                ? await updateBaoCaoChatLuongThuocNguyenLieu(report.id, formData)
                : await createBaoCaoChatLuongThuocNguyenLieu(null, formData);

            setMessage(result.message);
            setSuccess(!!result.success);

            if (result.success && !isEdit) {
                formRef.current?.reset();
                setData(createEmptyChatLuongData());
            }
        });
    };

    return (
        <div className="rounded-lg bg-white">
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                {donViTen && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <label className="block text-sm font-semibold text-blue-900 mb-1">
                            Đơn vị báo cáo
                        </label>
                        <div className="text-base text-blue-800">{donViTen}</div>
                    </div>
                )}

                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin kỳ báo cáo</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kỳ báo cáo <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="kyBaoCao"
                                defaultValue={report?.kyBaoCao || 'KY_1'}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            >
                                <option value="KY_1">Kỳ 1 (6 tháng)</option>
                                <option value="KY_2">Kỳ 2 (1 năm)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Từ ngày <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="tuNgay"
                                defaultValue={report ? formatDateInput(report.tuNgay) : ''}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Đến ngày <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="denNgay"
                                defaultValue={report ? formatDateInput(report.denNgay) : ''}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Bảng báo cáo</h3>
                    <input type="hidden" name="duLieu" value={JSON.stringify(data)} readOnly />
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="min-w-[1600px] w-full border-collapse bg-white text-sm">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th rowSpan={2} className="sticky left-0 z-20 w-16 border-b border-r border-gray-200 bg-gray-50 px-3 py-3 text-center font-semibold text-gray-700">TT</th>
                                    <th rowSpan={2} className="sticky left-16 z-20 w-80 border-b border-r border-gray-200 bg-gray-50 px-3 py-3 text-left font-semibold text-gray-700">Chỉ tiêu</th>
                                    <th rowSpan={2} className="w-24 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Đơn vị tính</th>
                                    <th rowSpan={2} className="w-32 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Tổng số</th>
                                    <th colSpan={7} className="border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Mẫu lấy là thuốc</th>
                                    <th rowSpan={2} className="w-40 border-b border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">Mẫu lấy là nguyên liệu làm thuốc</th>
                                </tr>
                                <tr className="bg-gray-50">
                                    {CHAT_LUONG_COLUMNS.slice(1, 8).map((column) => (
                                        <th key={column.key} className="w-36 border-b border-r border-gray-200 px-3 py-3 text-center font-semibold text-gray-700">
                                            {column.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {CHAT_LUONG_ROWS.map((row) => (
                                    <tr key={row.key} className="hover:bg-gray-50">
                                        <td className="sticky left-0 z-10 border-r border-gray-200 bg-white px-3 py-2 text-center font-medium text-gray-700">
                                            {row.stt}
                                        </td>
                                        <td className="sticky left-16 z-10 border-r border-gray-200 bg-white px-3 py-2 text-gray-900">
                                            {row.chiTieu}
                                        </td>
                                        <td className="border-r border-gray-200 px-3 py-2 text-center text-gray-600">{row.donViTinh}</td>
                                        {CHAT_LUONG_COLUMNS.map((column) => {
                                            const suggestedValue = row.valueType === 'percent'
                                                ? getSuggestedChatLuongPercentage(data, row.key, column.key)
                                                : null;

                                            return (
                                                <td key={column.key} className="border-r border-gray-100 px-2 py-2 align-top">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max={row.valueType === 'percent' ? '100' : undefined}
                                                        step={row.valueType === 'percent' ? '0.01' : '1'}
                                                        value={data[row.key][column.key]}
                                                        onChange={(event) => {
                                                            const nextValue = Number(event.target.value);
                                                            setData((current) => updateCell(
                                                                current,
                                                                row.key,
                                                                column.key,
                                                                Number.isFinite(nextValue) ? nextValue : 0
                                                            ));
                                                        }}
                                                        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-right focus:border-blue-500 focus:ring-blue-500"
                                                        required
                                                    />
                                                    {suggestedValue !== null && (
                                                        <div className="mt-1 text-right text-[11px] text-gray-500">
                                                            Gợi ý: {suggestedValue.toFixed(2)}%
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                        Các ô phần trăm có giá trị gợi ý tự tính nhưng vẫn cho phép chỉnh sửa thủ công.
                    </p>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    {message && (
                        <div className={`mb-4 p-4 rounded-md ${success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                            <p className={`text-sm ${success ? 'text-green-800' : 'text-red-800'}`}>{message}</p>
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={isPending}
                        className="rounded bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
                    >
                        {isPending ? 'Đang gửi...' : isEdit ? 'Cập nhật báo cáo' : 'Hoàn thành báo cáo'}
                    </button>
                </div>
            </form>
        </div>
    );
}
