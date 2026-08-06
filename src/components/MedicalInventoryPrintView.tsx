import type { BaoCaoCoSoKCB, DonVi, ThuocTonKho } from '@prisma/client';
import PrintReportActions from '@/components/PrintReportActions';
import { formatVietnameseDate, getVietnameseDateParts } from '@/lib/utils/date-server';
import { formatVietnameseDecimal } from '@/lib/utils/medical-decimal';

type MedicalInventoryPrintReport = BaoCaoCoSoKCB & {
    donVi: DonVi | null;
    thuocTonKho: ThuocTonKho[];
};

type MedicalInventoryPrintViewProps = {
    report: MedicalInventoryPrintReport;
};

function formatDate(date: Date | string) {
    return formatVietnameseDate(date);
}

function formatDay(date: Date | string) {
    return getVietnameseDateParts(date)?.day || '';
}

function formatMonth(date: Date | string) {
    return getVietnameseDateParts(date)?.month || '';
}

function formatYear(date: Date | string) {
    return getVietnameseDateParts(date)?.year || '';
}

function displayNumber(value: unknown) {
    return formatVietnameseDecimal(value);
}

export default function MedicalInventoryPrintView({ report }: MedicalInventoryPrintViewProps) {
    const facilityName = report.tenCoSo || report.donVi?.tenDonVi || '';
    const reportDate = report.ngayBaoCao || new Date();

    return (
        <div className="medical-print-page mx-auto max-w-[1200px] bg-white p-6 text-black shadow-sm print:shadow-none">
            <PrintReportActions />

            <article className="medical-print-root">
                <header className="print-header">
                    <div className="print-agency">
                        <p className="font-bold uppercase">SỞ Y TẾ</p>
                        <p>
                            <span className="font-bold">Tên cơ sở:</span> {facilityName}
                        </p>
                        <p>
                            <span className="font-bold">Số:</span> ............
                        </p>
                    </div>

                    <div className="print-national">
                        <p className="font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                        <p className="font-bold">Độc lập - Tự do - Hạnh phúc</p>
                    </div>
                </header>

                <section className="mt-8 text-center">
                    <h1 className="print-title">
                        BÁO CÁO XUẤT, NHẬP, TỒN KHO, SỬ DỤNG THUỐC GÂY NGHIỆN, THUỐC HƯỚNG THẦN,
                        THUỐC TIỀN CHẤT, THUỐC PHÓNG XẠ, THUỐC DẠNG PHỐI HỢP CÓ CHỨA TIỀN CHẤT
                    </h1>
                    <p className="mt-2 italic">
                        (Từ ngày {formatDate(report.tuNgay)} đến ngày {formatDate(report.denNgay)})
                    </p>
                </section>

                <p className="mt-6">
                    <span className="font-bold">Kính gửi:</span> Sở Y tế thành phố Cần Thơ
                </p>

                <div className="mt-4 overflow-x-auto print:overflow-visible">
                    <table className="print-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Tên thuốc</th>
                                <th>Thành phần, Nồng độ/Hàm lượng</th>
                                <th>Tên dược chất gây nghiện, hướng thần, tiền chất</th>
                                <th>Số đăng ký lưu hành</th>
                                <th>Dạng bào chế</th>
                                <th>Nồng độ/Hàm lượng</th>
                                <th>Quy cách đóng gói</th>
                                <th>Đơn vị tính</th>
                                <th>Tồn kho kỳ trước</th>
                                <th>Nhập trong kỳ</th>
                                <th>Tổng số</th>
                                <th>Xuất trong kỳ</th>
                                <th>Hao hụt</th>
                                <th>Tồn kho cuối kỳ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {report.thuocTonKho.map((item) => (
                                <tr key={item.id}>
                                    <td className="text-center">{item.stt}</td>
                                    <td>{item.tenThuoc}</td>
                                    <td>{item.hoatChat}</td>
                                    <td>{item.tenDuocChatGayNghien || ''}</td>
                                    <td>{item.soDangKyLuuHanh || ''}</td>
                                    <td>{item.dangBaoChe}</td>
                                    <td>{item.nongDoHamLuong}</td>
                                    <td>{item.quyCachDongGoi}</td>
                                    <td>{item.donViTinh}</td>
                                    <td className="text-right">{displayNumber(item.tonKhoKyTruoc)}</td>
                                    <td className="text-right">{displayNumber(item.nhapTrongKy)}</td>
                                    <td className="text-right">{displayNumber(item.tongSo)}</td>
                                    <td className="text-right">{displayNumber(item.xuatTrongKy)}</td>
                                    <td className="text-right">{displayNumber(item.haoHut)}</td>
                                    <td className="text-right">{displayNumber(item.tonKhoCuoiKy)}</td>
                                </tr>
                            ))}
                            {report.thuocTonKho.length === 0 && (
                                <tr>
                                    <td colSpan={15} className="py-6 text-center">
                                        Chưa có dữ liệu thuốc tồn kho.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <footer className="mt-8 flex justify-end">
                    <div className="w-80 text-center">
                        <p>
                            ........, ngày {formatDay(reportDate)} tháng {formatMonth(reportDate)} năm {formatYear(reportDate)}
                        </p>
                        <p className="mt-2 font-bold">Đại diện đơn vị</p>
                        <p className="mt-1 italic">(Ký, ghi rõ họ tên)</p>
                    </div>
                </footer>
            </article>

            <style>{`
                .print-header {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                    gap: 24px;
                    font-size: 14px;
                    line-height: 1.5;
                }

                .print-national {
                    text-align: center;
                }

                .print-title {
                    font-size: 17px;
                    font-weight: 700;
                    line-height: 1.45;
                    text-transform: uppercase;
                }

                .print-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 10px;
                    line-height: 1.25;
                }

                .print-table th,
                .print-table td {
                    border: 1px solid #111;
                    padding: 4px 5px;
                    vertical-align: middle;
                    overflow-wrap: anywhere;
                }

                .print-table th {
                    text-align: center;
                    font-weight: 700;
                }

                @page {
                    size: A4 landscape;
                    margin: 12mm;
                }

                @media print {
                    body {
                        background: #fff !important;
                    }

                    body * {
                        visibility: hidden;
                    }

                    .medical-print-root,
                    .medical-print-root * {
                        visibility: visible;
                    }

                    .medical-print-root {
                        position: absolute;
                        inset: 0 auto auto 0;
                        width: 100%;
                        color: #000;
                    }

                    .medical-print-page {
                        max-width: none;
                        padding: 0;
                        box-shadow: none;
                    }

                    .no-print {
                        display: none !important;
                    }

                    .print-table {
                        page-break-inside: auto;
                    }

                    .print-table tr {
                        page-break-inside: avoid;
                        page-break-after: auto;
                    }

                    .print-table thead {
                        display: table-header-group;
                    }
                }
            `}</style>
        </div>
    );
}
