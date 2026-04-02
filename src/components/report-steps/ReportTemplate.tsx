'use client';

import { format } from 'date-fns';
import { MedicineRow } from './Step2MedicineInventory';

type Step1Data = {
    tuNgay: string;
    denNgay: string;
    tenCoSo: string;
    soVanBan: string;
    daiDienDonVi: string;
    ngayBaoCao: string;
};

type Props = {
    step1Data: Step1Data;
    medicineData: MedicineRow[];
    signature?: string;
    donViTen?: string;
};

export default function ReportTemplate({ step1Data, medicineData, signature, donViTen }: Props) {
    const formatDate = (dateStr: string) => {
        try {
            // Parse as UTC to ensure consistency between server and client
            const date = new Date(dateStr + 'T00:00:00.000Z');
            const day = String(date.getUTCDate()).padStart(2, '0');
            const month = String(date.getUTCMonth() + 1).padStart(2, '0');
            const year = date.getUTCFullYear();
            return `${day}/${month}/${year}`;
        } catch {
            return dateStr;
        }
    };

    // Parse ngayBaoCao để lấy ngày, tháng (using UTC to avoid hydration issues)
    const getDateParts = (dateStr: string) => {
        try {
            // Parse as UTC to ensure consistency between server and client
            const date = new Date(dateStr + 'T00:00:00.000Z');
            return {
                day: date.getUTCDate(),
                month: date.getUTCMonth() + 1,
                year: date.getUTCFullYear()
            };
        } catch {
            return { day: '', month: '', year: 2026 };
        }
    };

    const dateParts = getDateParts(step1Data.ngayBaoCao);

    return (
        <div
            id="report-template"
            className="bg-white p-8 max-w-[297mm] mx-auto"
            style={{
                fontFamily: "'Times New Roman', Times, serif",
                backgroundColor: '#ffffff',
                color: '#000000'
            }}
        >

            {/* Header - Two Column Layout */}
            <div className="flex justify-between mb-6">
                <div className="text-center w-5/12">
                    <p className="uppercase font-semibold text-sm">SỞ Y TẾ THÀNH PHỐ CẦN THƠ</p>
                    <p className="uppercase font-bold text-sm underline decoration-1 mb-2" style={{ textUnderlineOffset: '4px' }}>
                        {donViTen || step1Data.tenCoSo || '[TÊN ĐƠN VỊ]'}
                    </p>
                    <p className="text-sm">Số: {step1Data.soVanBan}</p>
                </div>

                <div className="text-center w-6/12">
                    <p className="uppercase font-bold text-sm">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                    <p className="font-bold text-sm underline decoration-1 mb-2" style={{ textUnderlineOffset: '4px' }}>
                        Độc lập - Tự do - Hạnh phúc
                    </p>
                    <p className="italic text-sm" suppressHydrationWarning>
                        Cần Thơ, ngày {dateParts.day} tháng {dateParts.month} năm {dateParts.year}
                    </p>
                </div>
            </div>

            {/* Title */}
            <div className="text-center mb-6">
                <h1 className="uppercase font-bold text-lg leading-relaxed">
                    BÁO CÁO XUẤT, NHẬP, TỒN KHO, SỬ DỤNG THUỐC GÂY NGHIỆN,<br />
                    THUỐC HƯỚNG THẦN, THUỐC TIỀN CHẤT, THUỐC PHÓNG XẠ,<br />
                    THUỐC DẠNG PHỐI HỢP CÓ CHỨA TIỀN CHẤT
                </h1>
                <p className="italic mt-2" suppressHydrationWarning>
                    (Từ ngày {formatDate(step1Data.tuNgay)} đến ngày {formatDate(step1Data.denNgay)})
                </p>
                <div className="mt-4 text-left pl-10">
                    <span className="font-semibold">Kính gửi:</span> Sở Y tế thành phố Cần Thơ
                </div>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-sm" style={{ borderColor: 'black' }}>
                    <thead>
                        <tr className="text-center font-bold" style={{ backgroundColor: '#f9fafb' }}>
                            <th className="w-10" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>STT</th>
                            <th className="w-48" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Tên thuốc</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Dạng bào chế</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Nồng độ/<br />Hàm lượng</th>
                            <th className="w-16" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Đơn vị tính</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Số lượng tồn kho kỳ trước chuyển sang</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Số lượng nhập trong kỳ</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle', backgroundColor: '#fffbeb' }}>Tổng số</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Số lượng xuất trong kỳ</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle' }}>Số lượng hao hụt</th>
                            <th className="w-24" style={{ border: '1px solid black', padding: '5px', verticalAlign: 'middle', backgroundColor: '#f0fdf4' }}>Tồn kho cuối kỳ</th>
                        </tr>
                        {/* Column numbering */}
                        <tr className="text-center italic text-xs text-gray-500">
                            <td style={{ border: '1px solid black', padding: '5px' }}>(1)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(2)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(3)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(4)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(5)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(6)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(7)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(8)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(9)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(10)</td>
                            <td style={{ border: '1px solid black', padding: '5px' }}>(11)</td>
                        </tr>
                    </thead>
                    <tbody>
                        {medicineData.filter(row => row.tenThuoc || row.hoatChat).map((row) => (
                            <tr key={row.id}>
                                <td className="text-center" style={{ border: '1px solid black', padding: '5px' }}>{row.stt}</td>
                                <td className="text-left" style={{ border: '1px solid black', padding: '5px' }}>{row.tenThuoc}</td>
                                <td className="text-center" style={{ border: '1px solid black', padding: '5px' }}>{row.dangBaoChe}</td>
                                <td className="text-center" style={{ border: '1px solid black', padding: '5px' }}>{row.nongDoHamLuong}</td>
                                <td className="text-center" style={{ border: '1px solid black', padding: '5px' }}>{row.donViTinh}</td>
                                <td className="text-center font-mono" style={{ border: '1px solid black', padding: '5px' }}>{row.tonKhoKyTruoc}</td>
                                <td className="text-center font-mono" style={{ border: '1px solid black', padding: '5px' }}>{row.nhapTrongKy}</td>
                                <td className="text-center font-mono font-bold" style={{ border: '1px solid black', padding: '5px', backgroundColor: '#fffbeb' }}>{row.tongSo}</td>
                                <td className="text-center font-mono" style={{ border: '1px solid black', padding: '5px' }}>{row.xuatTrongKy}</td>
                                <td className="text-center font-mono" style={{ border: '1px solid black', padding: '5px' }}>{row.haoHut}</td>
                                <td className="text-center font-mono font-bold" style={{ border: '1px solid black', padding: '5px', backgroundColor: '#f0fdf4' }}>{row.tonKhoCuoiKy}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Footer Notes */}
            <div className="mt-4 text-sm italic">
                <p>* Số lượng hao hụt bao gồm cả hỏng, vỡ, hết hạn dùng... nếu có, cần báo cáo chi tiết</p>
            </div>

            {/* Signature Section */}
            <div className="flex justify-between mt-8 mb-12">
                <div className="text-left w-5/12">
                    <p className="font-bold italic underline mb-1">Nơi nhận:</p>
                    <ul className="list-none text-sm pl-2">
                        <li>- Như trên;</li>
                        <li>- Lưu VT.</li>
                    </ul>
                </div>

                <div className="text-center w-5/12">
                    <p className="italic text-sm mb-2" suppressHydrationWarning>........., ngày ..... tháng ..... năm {dateParts.year}</p>
                    <p className="uppercase font-bold">GIÁM ĐỐC</p>
                    <p className="italic text-xs mb-16">(Ký, ghi rõ họ tên, chức danh đóng dấu (nếu có))</p>
                    {signature && (
                        <p className="text-center font-bold uppercase">{signature}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
