'use client';

import { useFormStatus } from 'react-dom';
import { useActionState } from 'react';
import { createBaoCaoGiaTriThuoc } from '@/lib/actions/bao-cao';
import { useEffect, useRef } from 'react';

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

export default function BaoCaoGiaTriThuocForm({ donViTen }: { donViTen?: string }) {
    // @ts-ignore
    const [state, formAction] = useActionState(createBaoCaoGiaTriThuoc, initialState);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
        }
    }, [state?.success]);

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
                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Thông tin kỳ báo cáo
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Report Period Type */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kỳ báo cáo <span className="text-red-500">*</span>
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="kyBaoCao"
                                        value="KY_1"
                                        defaultChecked
                                        className="w-4 h-4 text-blue-600"
                                        required
                                    />
                                    <span className="text-sm">Kỳ 1 (6 tháng)</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="kyBaoCao"
                                        value="KY_2"
                                        className="w-4 h-4 text-blue-600"
                                        required
                                    />
                                    <span className="text-sm">Kỳ 2 (1 năm)</span>
                                </label>
                            </div>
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

                {/* Medicine Values Section */}
                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Giá trị các loại thuốc (VNĐ)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Total Medicine Value */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tổng giá trị sử dụng thuốc <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="tongGiaTriSuDung"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Brand-name Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc biệt dược gốc <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocBietDuocGoc"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Generic Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc generic <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocGeneric"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Herbal Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc dược liệu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocDuocLieu"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Antibiotic */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kháng sinh <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="khangSinh"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Vaccine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Vắc xin <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="vacXin"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Biological Product */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sinh phẩm <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="sinhPham"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Radioactive Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc phóng xạ và hợp chất đánh dấu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocPhongXa"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Health Insurance Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giá trị sử dụng thuốc BHYT <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="giaTriBHYT"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        {/* Aid Medicine */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giá trị thuốc được viện trợ, viện trợ nhân đạo <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="giaTriVienTro"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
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
