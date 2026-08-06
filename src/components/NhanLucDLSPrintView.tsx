import type { BaoCaoNhanLucDLS, DonVi } from '@prisma/client';
import { format } from 'date-fns';
import NhanLucDLSPrintActions from '@/components/NhanLucDLSPrintActions';

type NhanLucDLSPrintReport = BaoCaoNhanLucDLS & {
    donVi: DonVi | null;
};

type NhanLucDLSPrintViewProps = {
    report: NhanLucDLSPrintReport;
};

function formatDay(date: Date | string) {
    return format(new Date(date), 'dd');
}

function formatMonth(date: Date | string) {
    return format(new Date(date), 'MM');
}

function formatYear(date: Date | string) {
    return format(new Date(date), 'yyyy');
}

export default function NhanLucDLSPrintView({ report }: NhanLucDLSPrintViewProps) {
    const unitName = report.donVi?.tenDonVi || '';
    const reportDate = report.ngayBaoCao || new Date();

    return (
        <div className="nhan-luc-print-page mx-auto max-w-[820px] bg-white p-8 text-black shadow-sm print:shadow-none">
            <NhanLucDLSPrintActions />

            <article className="nhan-luc-print-root">
                <header className="print-header">
                    <div>
                        <p className="font-bold uppercase">SỞ Y TẾ</p>
                        <p>
                            <span className="font-bold">Tên đơn vị:</span> {unitName}
                        </p>
                    </div>

                    <div className="print-national">
                        <p className="font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                        <p className="font-bold">Độc lập - Tự do - Hạnh phúc</p>
                    </div>
                </header>

                <section className="mt-10 text-center">
                    <h1 className="print-title">BÁO CÁO TÌNH HÌNH NHÂN LỰC DƯỢC LÂM SÀNG</h1>
                    <p className="mt-2">
                        <span className="font-bold">Năm báo cáo:</span> {report.namBaoCao}
                    </p>
                </section>

                <table className="print-table mt-8">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Nội dung</th>
                            <th>Số lượng/Thông tin</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="text-center">1</td>
                            <td>Sau đại học</td>
                            <td className="text-center">{report.sauDaiHoc}</td>
                        </tr>
                        <tr>
                            <td className="text-center">2</td>
                            <td>Đại học dược</td>
                            <td className="text-center">{report.daiHocDuoc}</td>
                        </tr>
                        <tr>
                            <td className="text-center">3</td>
                            <td>Khác</td>
                            <td>{report.khac || ''}</td>
                        </tr>
                        <tr>
                            <td className="text-center">4</td>
                            <td>Số lượng kiêm nhiệm</td>
                            <td className="text-center">{report.soLuongKiemNhiem}</td>
                        </tr>
                        <tr>
                            <td className="text-center">5</td>
                            <td>Số lượng có chứng chỉ</td>
                            <td className="text-center">{report.soLuongCoChungChi}</td>
                        </tr>
                    </tbody>
                </table>

                <footer className="mt-10 flex justify-end">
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
                    font-size: 18px;
                    font-weight: 700;
                    line-height: 1.45;
                    text-transform: uppercase;
                }

                .print-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 13px;
                    line-height: 1.4;
                }

                .print-table th,
                .print-table td {
                    border: 1px solid #111;
                    padding: 8px 10px;
                    vertical-align: middle;
                }

                .print-table th {
                    text-align: center;
                    font-weight: 700;
                }

                @page {
                    size: A4 portrait;
                    margin: 16mm;
                }

                @media print {
                    body {
                        background: #fff !important;
                    }

                    body * {
                        visibility: hidden;
                    }

                    .nhan-luc-print-root,
                    .nhan-luc-print-root * {
                        visibility: visible;
                    }

                    .nhan-luc-print-root {
                        position: absolute;
                        inset: 0 auto auto 0;
                        width: 100%;
                        color: #000;
                    }

                    .nhan-luc-print-page {
                        max-width: none;
                        padding: 0;
                        box-shadow: none;
                    }

                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
