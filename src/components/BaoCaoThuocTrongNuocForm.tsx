'use client';

import { useFormStatus } from 'react-dom';
import { useActionState } from 'react';
import { createBaoCaoThuocTrongNuoc } from '@/lib/actions/bao-cao';
import { useEffect, useRef, useState } from 'react';

const initialState = {
    message: '',
    success: false,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
        >
            {pending ? 'Đang gửi...' : 'Hoàn thành báo cáo'}
        </button>
    );
}

export default function BaoCaoThuocTrongNuocForm({ donViTen }: { donViTen?: string }) {
    // @ts-ignore
    const [state, formAction] = useActionState(createBaoCaoThuocTrongNuoc, initialState);
    const formRef = useRef<HTMLFormElement>(null);

    // State for quantity calculations
    const [soLuongTrungThau, setSoLuongTrungThau] = useState(0);
    const [soLuongTrongNuoc, setSoLuongTrongNuoc] = useState(0);
    const [tyLeSoLuong, setTyLeSoLuong] = useState(0);

    // State for value calculations
    const [giaTriTotal, setGiaTriTotal] = useState(0);
    const [giaTriTrongNuoc, setGiaTriTrongNuoc] = useState(0);
    const [tyLeGiaTri, setTyLeGiaTri] = useState(0);

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
            setSoLuongTrungThau(0);
            setSoLuongTrongNuoc(0);
            setTyLeSoLuong(0);
            setGiaTriTotal(0);
            setGiaTriTrongNuoc(0);
            setTyLeGiaTri(0);
        }
    }, [state?.success]);

    // Calculate quantity ratio
    useEffect(() => {
        if (soLuongTrungThau > 0) {
            const ratio = (soLuongTrongNuoc / soLuongTrungThau) * 100;
            setTyLeSoLuong(Math.round(ratio * 100) / 100); // Round to 2 decimal places
        } else {
            setTyLeSoLuong(0);
        }
    }, [soLuongTrungThau, soLuongTrongNuoc]);

    // Calculate value ratio
    useEffect(() => {
        if (giaTriTotal > 0) {
            const ratio = (giaTriTrongNuoc / giaTriTotal) * 100;
            setTyLeGiaTri(Math.round(ratio * 100) / 100); // Round to 2 decimal places
        } else {
            setTyLeGiaTri(0);
        }
    }, [giaTriTotal, giaTriTrongNuoc]);

    return (
        <div className="rounded-lg bg-white">
            <form ref={formRef} action={formAction} className="space-y-6">
                {/* Unit Name Display (Read-only) */}
                {donViTen && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <label className="block text-sm font-semibold text-blue-900 mb-1">
                            Đơn vị báo cáo
                        </label>
                        <div className="text-base text-blue-800">{donViTen}</div>
                    </div>
                )}

                {/* Report Period Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Kỳ báo cáo
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Period Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Chọn kỳ <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="kyBaoCao"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            >
                                <option value="KY_1">Kỳ 1 (6 tháng)</option>
                                <option value="KY_2">Kỳ 2 (1 năm)</option>
                            </select>
                        </div>

                        {/* From Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Từ ngày <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="tuNgay"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* To Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Đến ngày <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="denNgay"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Quantity Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Theo số lượng mặt hàng
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Total Quantity */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số lượng thuốc trúng thầu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="soLuongThuocTrungThau"
                                min="0"
                                defaultValue="0"
                                onChange={(e) => setSoLuongTrungThau(parseInt(e.target.value) || 0)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Domestic Quantity */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số lượng thuốc sản xuất trong nước trúng thầu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="soLuongThuocTrongNuocTrungThau"
                                min="0"
                                defaultValue="0"
                                onChange={(e) => setSoLuongTrongNuoc(parseInt(e.target.value) || 0)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Ratio (Calculated) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tỷ lệ mặt hàng thuốc sản xuất trong nước trúng thầu
                            </label>
                            <div className="mt-1 block w-full rounded-md border border-gray-200 px-4 py-2 bg-gray-50 text-gray-700 font-semibold">
                                {tyLeSoLuong.toFixed(2)}%
                            </div>
                            <p className="mt-1 text-xs text-gray-500">Tự động tính toán</p>
                        </div>
                    </div>
                </div>

                {/* Value Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Theo giá trị
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Total Value */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tổng số tiền thuốc sử dụng tại cơ sở y tế (VNĐ) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="tongSoTienThuoc"
                                min="0"
                                defaultValue="0"
                                onChange={(e) => setGiaTriTotal(parseInt(e.target.value) || 0)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Domestic Value */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tổng số tiền thuốc sản xuất trong nước sử dụng tại cơ sở y tế (VNĐ) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="tongSoTienThuocTrongNuoc"
                                min="0"
                                defaultValue="0"
                                onChange={(e) => setGiaTriTrongNuoc(parseInt(e.target.value) || 0)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Ratio (Calculated) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tỷ lệ giá trị thuốc sản xuất trong nước đã sử dụng tại cơ sở y tế
                            </label>
                            <div className="mt-1 block w-full rounded-md border border-gray-200 px-4 py-2 bg-gray-50 text-gray-700 font-semibold">
                                {tyLeGiaTri.toFixed(2)}%
                            </div>
                            <p className="mt-1 text-xs text-gray-500">Tự động tính toán</p>
                        </div>
                    </div>
                </div>

                {/* Submit Section */}
                <div className="border-t border-gray-200 pt-6">
                    {state?.message && (
                        <div className={`mb-4 p-4 rounded-md ${state.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                            }`}>
                            <p className={`text-sm ${state.success ? 'text-green-800' : 'text-red-800'}`}>
                                {state.message}
                            </p>
                        </div>
                    )}
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
