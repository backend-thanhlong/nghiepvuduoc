'use client';

import { useFormStatus } from 'react-dom';
import { useState } from 'react';
import { updateBaoCaoHeThongCungUng } from '@/lib/actions/bao-cao';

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

export default function EditBaoCaoHeThongCungUngForm({ report, donViTen }: { report: any; donViTen?: string }) {
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);

    async function handleSubmit(formData: FormData) {
        const result = await updateBaoCaoHeThongCungUng(report.id, formData);
        setMessage(result.message);
        setSuccess(!!result.success);
    }

    return (
        <div className="rounded-lg bg-white">
            <form action={handleSubmit} className="space-y-6">
                {/* Unit Name Display (Read-only) */}
                {donViTen && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <label className="block text-sm font-semibold text-blue-900 mb-1">
                            Đơn vị báo cáo
                        </label>
                        <div className="text-base text-blue-800">{donViTen}</div>
                    </div>
                )}

                {/* Report Dates Section */}
                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Thông tin báo cáo
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số lượng tính đến ngày <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="soLuongTinhDenNgay"
                                defaultValue={new Date(report.soLuongTinhDenNgay).toISOString().split('T')[0]}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Ngày báo cáo <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="ngayBaoCao"
                                defaultValue={new Date(report.ngayBaoCao).toISOString().split('T')[0]}
                                className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Report Table - Same structure as create form but with defaultValue */}
                <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Bảng báo cáo</h3>

                    {/* I. Hệ thống cung ứng thuốc */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 bg-blue-50 p-2 rounded">I. Hệ thống cung ứng thuốc</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">1. Số cơ sở bán buôn thuốc, nguyên liệu làm thuốc (Cơ sở) <span className="text-red-500">*</span></label>
                                <input type="number" name="soCoSoBanBuon" min="0" defaultValue={report.soCoSoBanBuon} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">2. Tổng số cơ sở bán lẻ (Cơ sở) <span className="text-red-500">*</span></label>
                                <input type="number" name="tongSoCoSoBanLe" min="0" defaultValue={report.tongSoCoSoBanLe} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">2.1. Số nhà thuốc (Nhà thuốc) <span className="text-red-500">*</span></label>
                                <input type="number" name="soNhaThuoc" min="0" defaultValue={report.soNhaThuoc} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">2.2. Số quầy thuốc (Quầy thuốc) <span className="text-red-500">*</span></label>
                                <input type="number" name="soQuayThuoc" min="0" defaultValue={report.soQuayThuoc} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">2.3. Số Tủ thuốc Trạm Y tế (Tủ thuốc) <span className="text-red-500">*</span></label>
                                <input type="number" name="soTuThuoc" min="0" defaultValue={report.soTuThuoc} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">2.4. Số cơ sở bán lẻ thuốc / 10.000 dân (Cơ sở) <span className="text-red-500">*</span></label>
                                <input type="number" name="soCoSoBanLeTren10kDan" min="0" step="0.01" defaultValue={report.soCoSoBanLeTren10kDan} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                        </div>
                    </div>

                    {/* II. Hoạt động sản xuất kinh doanh mỹ phẩm */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 bg-green-50 p-2 rounded">II. Hoạt động sản xuất kinh doanh mỹ phẩm</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">3. Số cơ sở sản xuất mỹ phẩm trên địa bàn (Cơ sở) <span className="text-red-500">*</span></label>
                                <input type="number" name="soCoSoSanXuatMyPham" min="0" defaultValue={report.soCoSoSanXuatMyPham} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">4. Số phiếu công bố sản phẩm mỹ phẩm sản xuất trên địa bàn đã được cấp số tiếp nhận (Phiếu) <span className="text-red-500">*</span></label>
                                <input type="number" name="soPhieuCongBo" min="0" defaultValue={report.soPhieuCongBo} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">5. Giá trị mỹ phẩm sản xuất trên địa bàn (Triệu đồng) <span className="text-red-500">*</span></label>
                                <input type="number" name="giaTriMyPham" min="0" defaultValue={Number(report.giaTriMyPham)} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                        </div>
                    </div>

                    {/* III. Nhân lực dược */}
                    <div className="mb-6">
                        <h4 className="font-semibold text-gray-900 mb-3 bg-purple-50 p-2 rounded">III. Nhân lực dược</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">6. Tiến sỹ Dược/Dược sĩ CKII (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="tienSyDuocCK2" min="0" defaultValue={report.tienSyDuocCK2} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">7. Thạc sỹ Dược/ Dược sĩ CK1 (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="thacSyDuocCK1" min="0" defaultValue={report.thacSyDuocCK1} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">8. Dược sỹ Đại học (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="duocSyDaiHoc" min="0" defaultValue={report.duocSyDaiHoc} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">9. Dược sỹ CĐ, TH & KTV TH Dược (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="duocSyTrungCapKyThuat" min="0" defaultValue={report.duocSyTrungCapKyThuat} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">10. Dược tá (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="duocTa" min="0" defaultValue={report.duocTa} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">11. Số Dược sỹ ĐH cho 10.000 dân (Người) <span className="text-red-500">*</span></label>
                                <input type="number" name="duocSyDHTren10kDan" min="0" step="0.01" defaultValue={report.duocSyDHTren10kDan} className="mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500" required />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit Section */}
                <div className="border-t border-gray-200 pt-6">
                    {message && (
                        <div className={`mb-4 p-4 rounded-md ${success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                            <p className={`text-sm ${success ? 'text-green-800' : 'text-red-800'}`}>{message}</p>
                        </div>
                    )}
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
