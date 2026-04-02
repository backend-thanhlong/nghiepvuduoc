'use client';

import { useFormStatus } from 'react-dom';
import { useState, useEffect } from 'react';
import { updateBaoCaoGiaTriThuoc } from '@/lib/actions/bao-cao';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="rounded bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
        >
            {pending ? 'Đang cập nhật...' : 'Cập nhật báo cáo'}
        </button>
    );
}

interface EditBaoCaoGiaTriThuocFormProps {
    report: any;
    donViTen?: string;
}

export default function EditBaoCaoGiaTriThuocForm({ report, donViTen }: EditBaoCaoGiaTriThuocFormProps) {
    const router = useRouter();
    const [isPending, setIsPending] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsPending(true);

        const formData = new FormData(event.currentTarget);
        const result = await updateBaoCaoGiaTriThuoc(report.id, formData);

        if (result.success) {
            toast.success(result.message);
            router.push('/bao-cao/tt25/gia-tri-thuoc');
        } else {
            toast.error(result.message);
        }

        setIsPending(false);
    };

    return (
        <div className="rounded-lg bg-white">
            <form onSubmit={handleSubmit} className="space-y-6">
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
                                        defaultChecked={report.kyBaoCao === 'KY_1'}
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
                                        defaultChecked={report.kyBaoCao === 'KY_2'}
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
                                defaultValue={new Date(report.tuNgay).toISOString().split('T')[0]}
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
                                defaultValue={new Date(report.denNgay).toISOString().split('T')[0]}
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
                        {/* All medicine value fields */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc biệt dược gốc <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocBietDuocGoc"
                                min="0"
                                defaultValue={Number(report.thuocBietDuocGoc)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc generic <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocGeneric"
                                min="0"
                                defaultValue={Number(report.thuocGeneric)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc dược liệu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocDuocLieu"
                                min="0"
                                defaultValue={Number(report.thuocDuocLieu)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Kháng sinh <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="khangSinh"
                                min="0"
                                defaultValue={Number(report.khangSinh)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Vắc xin <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="vacXin"
                                min="0"
                                defaultValue={Number(report.vacXin)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sinh phẩm <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="sinhPham"
                                min="0"
                                defaultValue={Number(report.sinhPham)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Thuốc phóng xạ và hợp chất đánh dấu <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="thuocPhongXa"
                                min="0"
                                defaultValue={Number(report.thuocPhongXa)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giá trị sử dụng thuốc BHYT <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="giaTriBHYT"
                                min="0"
                                defaultValue={Number(report.giaTriBHYT)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giá trị thuốc được viện trợ, viện trợ nhân đạo <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="giaTriVienTro"
                                min="0"
                                defaultValue={Number(report.giaTriVienTro)}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Section */}
                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => router.push('/bao-cao/tt25/gia-tri-thuoc')}
                        className="rounded bg-gray-200 px-6 py-3 text-gray-700 font-medium hover:bg-gray-300 transition-colors"
                        disabled={isPending}
                    >
                        Hủy
                    </button>
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
