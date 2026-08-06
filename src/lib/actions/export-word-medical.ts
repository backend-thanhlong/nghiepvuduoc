'use server';

import { readFile } from 'fs/promises';
import path from 'path';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { formatVietnameseDate, getVietnameseDateParts } from '@/lib/utils/date-server';
import { formatVietnameseDecimal } from '@/lib/utils/medical-decimal';
import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';

type WordExportResult =
    | { success: false; message: string }
    | { success: true; data: string; fileName: string; message: string };

function formatDateValue(date: Date | string | null | undefined) {
    if (!date) return '';
    return formatVietnameseDate(date);
}

function formatDatePart(date: Date | string | null | undefined, part: 'day' | 'month' | 'year') {
    if (!date) return '';

    const value = getVietnameseDateParts(date);
    if (!value) return '';

    return value[part];
}

function displayNumber(value: unknown) {
    return formatVietnameseDecimal(value);
}

function joinLines(values: Array<string | null | undefined>) {
    return values
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value))
        .join('\n');
}

function getTemplatePath() {
    return path.join(process.cwd(), 'Template.docx');
}

function getFileSafeName(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'Bao_cao';
}

export async function exportMedicalReportToWord(reportId: string): Promise<WordExportResult> {
    try {
        const session = await auth();
        if (!session?.user) {
            return { success: false, message: 'Bạn chưa đăng nhập.' };
        }

        if (!reportId) {
            return { success: false, message: 'Thiếu ID báo cáo.' };
        }

        const isAdmin = session.user.role === 'ADMIN';
        if (!isAdmin && !session.user.donViId) {
            return { success: false, message: 'Bạn chưa được gán đơn vị.' };
        }

        const report = await prisma.baoCaoCoSoKCB.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: true,
                thuocTonKho: {
                    orderBy: { stt: 'asc' },
                },
            },
        });

        if (!report) {
            return { success: false, message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xuất báo cáo này.' };
        }

        if (report.thuocTonKho.length === 0) {
            return { success: false, message: 'Báo cáo chưa có dữ liệu thuốc để xuất.' };
        }

        const template = await readFile(getTemplatePath());
        const zip = new PizZip(template);
        const doc = new Docxtemplater(zip, {
            paragraphLoop: true,
            linebreaks: true,
        });

        doc.render({
            tenDonVi: report.donVi?.tenDonVi || report.tenCoSo || '',
            tuNgay: formatDateValue(report.tuNgay),
            denNgay: formatDateValue(report.denNgay),
            ngayBaoCaoNgay: formatDatePart(report.ngayBaoCao, 'day'),
            ngayBaoCaoThang: formatDatePart(report.ngayBaoCao, 'month'),
            ngayBaoCaoNam: formatDatePart(report.ngayBaoCao, 'year'),
            thuocTonKho: report.thuocTonKho.map((thuoc) => ({
                stt: thuoc.stt.toString(),
                tenThuocDangBaoCheQuyCach: joinLines([
                    thuoc.tenThuoc,
                    thuoc.dangBaoChe,
                    thuoc.quyCachDongGoi,
                ]),
                thanhPhanNongDoHamLuong: joinLines([
                    thuoc.hoatChat,
                    thuoc.nongDoHamLuong,
                ]),
                tenDuocChatGayNghien: thuoc.tenDuocChatGayNghien || '',
                soDangKyLuuHanh: thuoc.soDangKyLuuHanh || '',
                donViTinh: thuoc.donViTinh,
                tonKhoKyTruoc: displayNumber(thuoc.tonKhoKyTruoc),
                nhapTrongKy: displayNumber(thuoc.nhapTrongKy),
                tongSo: displayNumber(thuoc.tongSo),
                xuatTrongKy: displayNumber(thuoc.xuatTrongKy),
                haoHut: displayNumber(thuoc.haoHut),
                tonKhoCuoiKy: displayNumber(thuoc.tonKhoCuoiKy),
            })),
        });

        const buffer = doc.getZip().generate({
            type: 'nodebuffer',
            compression: 'DEFLATE',
        });
        const fileName = `${getFileSafeName(report.tenCoSo || report.donVi?.tenDonVi || 'Bao_cao_KSDB')}_${new Date().toISOString().split('T')[0]}.docx`;

        return {
            success: true,
            data: buffer.toString('base64'),
            fileName,
            message: 'Xuất file Word thành công.',
        };
    } catch (error) {
        console.error('Error exporting medical report to Word:', error);
        return { success: false, message: 'Lỗi khi xuất báo cáo ra Word.' };
    }
}
