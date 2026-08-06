'use client';

import { useFormStatus } from 'react-dom';
import { useActionState } from 'react';
import { createBaoCaoNhanLucDLS } from '@/lib/actions/bao-cao';
import { useEffect, useRef, useState } from 'react';
import { formatDateForInputValue } from '@/lib/utils/date-server';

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

export default function BaoCaoNhanLucDLSForm({ donViTen }: { donViTen?: string }) {
    // @ts-ignore
    const [state, formAction] = useActionState(createBaoCaoNhanLucDLS, initialState);
    const formRef = useRef<HTMLFormElement>(null);
    const [namBaoCao, setNamBaoCao] = useState('');
    const [ngayBaoCao, setNgayBaoCao] = useState('');

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
            setNamBaoCao(String(new Date().getFullYear()));
            setNgayBaoCao(formatDateForInputValue(new Date()));
        }
    }, [state?.success]);

    useEffect(() => {
        setNamBaoCao(String(new Date().getFullYear()));
        setNgayBaoCao(formatDateForInputValue(new Date()));
    }, []);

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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Year */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Năm báo cáo <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            name="namBaoCao"
                            value={namBaoCao}
                            onChange={(event) => setNamBaoCao(event.target.value)}
                            min="2000"
                            max="2100"
                            className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Report Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ngày báo cáo <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            name="ngayBaoCao"
                            value={ngayBaoCao}
                            onChange={(event) => setNgayBaoCao(event.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                            required
                        />
                    </div>
                </div>

                {/* Professional Qualifications Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Trình độ chuyên môn
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Postgraduate */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sau đại học <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="sauDaiHoc"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Số lượng nhân viên có trình độ sau đại học</p>
                        </div>

                        {/* Pharmaceutical University */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Đại học Dược <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="daiHocDuoc"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Số lượng nhân viên tốt nghiệp đại học Dược</p>
                        </div>

                        {/* Other Qualifications */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Khác
                            </label>
                            <input
                                type="text"
                                name="khac"
                                placeholder="Ví dụ: Cao đẳng Dược: 5 người"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                            />
                            <p className="mt-1 text-xs text-gray-500">Mô tả các trình độ khác (không bắt buộc)</p>
                        </div>
                    </div>
                </div>

                {/* Staff Counts Section */}
                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Thông tin nhân lực DLS
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Part-time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số lượng kiêm nhiệm làm công tác dược lâm sàng <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="soLuongKiemNhiem"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Nhân viên làm việc kiêm nhiệm</p>
                        </div>

                        {/* Certified */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số lượng đã được cấp chứng chỉ hành nghề về dược lâm sàng <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="soLuongCoChungChi"
                                min="0"
                                defaultValue="0"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Nhân viên có chứng chỉ hành nghề DLS</p>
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
