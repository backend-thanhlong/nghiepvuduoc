import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { uploadFileToMinio } from '@/lib/minio-client';

const MAX_FILE_SIZE = 50 * 1024 * 1024;

function jsonResponse(payload: { success: boolean; message: string }, status = 200) {
    return NextResponse.json(payload, { status });
}

export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user?.donViId) {
            return jsonResponse({ success: false, message: 'Bạn chưa đăng nhập.' }, 401);
        }

        const formData = await request.formData();
        const baoCaoId = String(formData.get('baoCaoId') ?? '');
        const file = formData.get('file');

        if (!baoCaoId) {
            return jsonResponse({ success: false, message: 'Thiếu ID báo cáo.' }, 400);
        }

        if (!(file instanceof File)) {
            return jsonResponse({ success: false, message: 'Vui lòng chọn tệp đính kèm.' }, 400);
        }

        if (file.type !== 'application/pdf') {
            return jsonResponse({ success: false, message: 'Chỉ chấp nhận định dạng PDF.' }, 400);
        }

        if (file.size > MAX_FILE_SIZE) {
            return jsonResponse({ success: false, message: 'Tệp PDF không được vượt quá 50MB.' }, 400);
        }

        const existingReport = await prisma.baoCaoCoSoKCB.findFirst({
            where: {
                id: baoCaoId,
                donViId: session.user.donViId,
            },
            select: {
                id: true,
                trangThai: true,
            },
        });

        if (!existingReport) {
            return jsonResponse({ success: false, message: 'Không tìm thấy báo cáo hoặc bạn không có quyền nộp báo cáo này.' }, 404);
        }

        if (existingReport.trangThai !== 'DRAFT') {
            return jsonResponse({ success: false, message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.' }, 400);
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = `signed_report_${baoCaoId}_${Date.now()}.pdf`;
        const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

        if (!uploadResult.success) {
            return jsonResponse({ success: false, message: 'Lỗi khi tải tệp lên server.' }, 500);
        }

        await prisma.baoCaoCoSoKCB.update({
            where: { id: baoCaoId },
            data: {
                trangThai: 'SUBMITTED',
                trangThaiDuyet: 'PENDING',
                pdfUrl: uploadResult.url,
                signed: true,
            },
        });

        revalidatePath('/bao-cao/ksdb/medical');
        return jsonResponse({ success: true, message: 'Đã nộp báo cáo thành công!' });
    } catch (error) {
        console.error('Error submitting signed medical report:', error);
        return jsonResponse({ success: false, message: 'Lỗi khi nộp báo cáo.' }, 500);
    }
}
