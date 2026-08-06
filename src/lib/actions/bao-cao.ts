'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import {
    CHAT_LUONG_COLUMNS,
    CHAT_LUONG_ROWS,
    createEmptyChatLuongData,
    normalizeChatLuongData,
    type ChatLuongData,
} from '@/lib/bao-cao-chat-luong-thuoc';

export async function createBaoCaoKSDB(formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập hoặc không có đơn vị.' };

    const kyBaoCao = formData.get('kyBaoCao') as string;
    const noiDungText = formData.get('noiDung') as string;

    // Logic đơn giản: doiTuong lấy từ thông tin đơn vị hoặc mặc định
    // Ở đây ta tạm lấy từ form hoặc default.
    // Nhưng user không nhập doiTuong, ta query đơn vị để lấy loại.
    const donVi = await prisma.donVi.findUnique({ where: { id: session.user.donViId } });

    try {
        await prisma.baoCaoKSDB.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao,
                doiTuong: donVi?.loaiDonVi || 'OTHER',
                noiDung: { text: noiDungText },
            },
        });
        revalidatePath('/bao-cao/ksdb');
        return { message: 'Gửi báo cáo thành công!', success: true };
    } catch (error) {
        return { message: 'Lỗi khi gửi báo cáo.' };
    }
}

export async function createBaoCaoTT25(formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    const kyBaoCao = formData.get('kyBaoCao') as string;
    const noiDungText = formData.get('noiDung') as string;

    try {
        await prisma.baoCaoTT25.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao,
                noiDung: { text: noiDungText },
            },
        });
        revalidatePath('/bao-cao/tt25');
        return { message: 'Gửi báo cáo thành công!', success: true };
    } catch (error) {
        return { message: 'Lỗi khi gửi báo cáo.' };
    }
}

export async function createBaoCaoNhanLucDLS(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    // Extract form data
    const namBaoCao = parseInt(formData.get('namBaoCao') as string);
    const ngayBaoCao = new Date(formData.get('ngayBaoCao') as string);
    const sauDaiHoc = parseInt(formData.get('sauDaiHoc') as string);
    const daiHocDuoc = parseInt(formData.get('daiHocDuoc') as string);
    const khac = formData.get('khac') as string || null;
    const soLuongKiemNhiem = parseInt(formData.get('soLuongKiemNhiem') as string);
    const soLuongCoChungChi = parseInt(formData.get('soLuongCoChungChi') as string);

    // Validation
    if (!namBaoCao || !ngayBaoCao) {
        return { message: 'Vui lòng điền đầy đủ thông tin năm và ngày báo cáo.' };
    }

    if (isNaN(sauDaiHoc) || isNaN(daiHocDuoc) || isNaN(soLuongKiemNhiem) || isNaN(soLuongCoChungChi)) {
        return { message: 'Vui lòng nhập số hợp lệ cho các trường số lượng.' };
    }

    if (sauDaiHoc < 0 || daiHocDuoc < 0 || soLuongKiemNhiem < 0 || soLuongCoChungChi < 0) {
        return { message: 'Số lượng không thể âm.' };
    }

    try {
        await prisma.baoCaoNhanLucDLS.create({
            data: {
                donViId: session.user.donViId,
                namBaoCao,
                ngayBaoCao,
                sauDaiHoc,
                daiHocDuoc,
                khac,
                soLuongKiemNhiem,
                soLuongCoChungChi,
                trangThai: 'DRAFT', // Created as draft
            },
        });
        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Tạo báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error creating workforce report:', error);
        return { message: 'Lỗi khi tạo báo cáo. Vui lòng thử lại.' };
    }
}

export async function getBaoCaoNhanLucDLSById(reportId: string) {
    const session = await auth();
    if (!session?.user) return { message: 'Bạn chưa đăng nhập.', success: false };

    const isAdmin = session.user.role === 'ADMIN';
    if (!isAdmin && !session.user.donViId) {
        return { message: 'Bạn chưa được gán đơn vị.', success: false };
    }

    try {
        const report = await prisma.baoCaoNhanLucDLS.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: true,
            },
        });

        if (!report) {
            return { message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xem báo cáo này.', success: false };
        }

        return { message: 'Lấy báo cáo thành công.', success: true, data: report };
    } catch (error) {
        console.error('Error getting workforce report:', error);
        return { message: 'Lỗi khi lấy báo cáo.', success: false };
    }
}

// Upload file for DLS report
export async function uploadFileForBaoCaoNhanLucDLS(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        // Verify ownership and draft status
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể tải file cho báo cáo ở trạng thái nháp.', success: false };

        const file = formData.get('file') as File;
        if (!file) return { message: 'Vui lòng chọn file.', success: false };

        // Validate file type (PDF only)
        if (file.type !== 'application/pdf') {
            return { message: 'Chỉ chấp nhận file PDF.', success: false };
        }

        // Validate file size (max 50MB)
        const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
        if (file.size > MAX_FILE_SIZE) {
            return { message: 'Kích thước file không được vượt quá 50MB.', success: false };
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Generate unique file name
        const timestamp = Date.now();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `nhan-luc-dls/${reportId}_${timestamp}_${sanitizedName}`;

        // Upload to MinIO (import needed at top of file)
        const { uploadFileToMinio } = await import('@/lib/minio-client');
        const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

        if (!uploadResult.success) {
            return { message: 'Lỗi khi tải file lên server.', success: false };
        }

        // Update report with file info
        await prisma.baoCaoNhanLucDLS.update({
            where: { id: reportId },
            data: {
                tepDinhKem: fileName,
                tenTepDinhKem: file.name,
            },
        });

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Tải file thành công!', success: true, fileName: file.name };
    } catch (error) {
        console.error('Error uploading file for workforce report:', error);
        return { message: 'Lỗi khi tải file. Vui lòng thử lại.', success: false };
    }
}

// Submit a DRAFT report to admin (with optional file)
export async function submitBaoCaoNhanLucDLS(reportId: string, formData?: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        // Verify ownership and draft status
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.', success: false };

        // Handle file upload if provided
        if (formData) {
            const file = formData.get('file') as File | null;
            if (file && file.size > 0) {
                // Validate file type (PDF only)
                if (file.type !== 'application/pdf') {
                    return { message: 'Chỉ chấp nhận file PDF.', success: false };
                }

                // Validate file size (max 50MB)
                const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
                if (file.size > MAX_FILE_SIZE) {
                    return { message: 'Kích thước file không được vượt quá 50MB.', success: false };
                }

                // Convert file to buffer
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);

                // Generate unique file name
                const timestamp = Date.now();
                const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const fileName = `nhan-luc-dls/${reportId}_${timestamp}_${sanitizedName}`;

                // Upload to MinIO
                const { uploadFileToMinio } = await import('@/lib/minio-client');
                const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

                if (!uploadResult.success) {
                    return { message: 'Lỗi khi tải file lên server.', success: false };
                }

                // Update report with file info and submit
                await prisma.baoCaoNhanLucDLS.update({
                    where: { id: reportId },
                    data: {
                        tepDinhKem: fileName,
                        tenTepDinhKem: file.name,
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            } else {
                // Submit without file
                await prisma.baoCaoNhanLucDLS.update({
                    where: { id: reportId },
                    data: {
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            }
        } else {
            // Submit without file
            await prisma.baoCaoNhanLucDLS.update({
                where: { id: reportId },
                data: {
                    trangThai: 'SUBMITTED',
                    trangThaiDuyet: 'PENDING',
                },
            });
        }

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Nộp báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error submitting workforce report:', error);
        return { message: 'Lỗi khi nộp báo cáo. Vui lòng thử lại.', success: false };
    }
}

// Update a DRAFT report
export async function updateBaoCaoNhanLucDLS(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        // Verify ownership and draft status
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể chỉnh sửa báo cáo ở trạng thái nháp.' };

        // Extract and validate form data
        const namBaoCao = parseInt(formData.get('namBaoCao') as string);
        const ngayBaoCao = new Date(formData.get('ngayBaoCao') as string);
        const sauDaiHoc = parseInt(formData.get('sauDaiHoc') as string);
        const daiHocDuoc = parseInt(formData.get('daiHocDuoc') as string);
        const khac = formData.get('khac') as string || null;
        const soLuongKiemNhiem = parseInt(formData.get('soLuongKiemNhiem') as string);
        const soLuongCoChungChi = parseInt(formData.get('soLuongCoChungChi') as string);

        if (!namBaoCao || !ngayBaoCao) {
            return { message: 'Vui lòng điền đầy đủ thông tin năm và ngày báo cáo.' };
        }

        if (isNaN(sauDaiHoc) || isNaN(daiHocDuoc) || isNaN(soLuongKiemNhiem) || isNaN(soLuongCoChungChi)) {
            return { message: 'Vui lòng nhập số hợp lệ cho các trường số lượng.' };
        }

        if (sauDaiHoc < 0 || daiHocDuoc < 0 || soLuongKiemNhiem < 0 || soLuongCoChungChi < 0) {
            return { message: 'Số lượng không thể âm.' };
        }

        // Update report
        await prisma.baoCaoNhanLucDLS.update({
            where: { id: reportId },
            data: {
                namBaoCao,
                ngayBaoCao,
                sauDaiHoc,
                daiHocDuoc,
                khac,
                soLuongKiemNhiem,
                soLuongCoChungChi,
            },
        });

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Cập nhật báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error updating workforce report:', error);
        return { message: 'Lỗi khi cập nhật báo cáo. Vui lòng thử lại.' };
    }
}

// Delete a DRAFT report (user only)
export async function deleteBaoCaoNhanLucDLS(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        // Verify ownership and draft status
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể xóa báo cáo ở trạng thái nháp.' };

        // Delete report
        await prisma.baoCaoNhanLucDLS.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting workforce report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Approve a report
export async function approveBaoCaoNhanLucDLS(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể duyệt báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoNhanLucDLS.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null,
            },
        });

        revalidatePath('/baoao/tt25/nhan-luc-dls');
        return { message: 'Duyệt báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error approving workforce report:', error);
        return { message: 'Lỗi khi duyệt báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Reject a report
export async function rejectBaoCaoNhanLucDLS(reportId: string, lyDoTuChoi: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
        return { message: 'Vui lòng nhập lý do từ chối.' };
    }

    try {
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể từ chối báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoNhanLucDLS.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi.trim(),
                ngayDuyet: new Date(),
            },
        });

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Đã từ chối báo cáo.', success: true };
    } catch (error) {
        console.error('Error rejecting workforce report:', error);
        return { message: 'Lỗi khi từ chối báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Delete any report
export async function adminDeleteBaoCaoNhanLucDLS(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoNhanLucDLS.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };

        await prisma.baoCaoNhanLucDLS.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/nhan-luc-dls');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting workforce report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// ============================================================
// Medicine Value Report (Giá trị thuốc đã sử dụng) Actions
// ============================================================

const GIA_TRI_THUOC_MONEY_FIELDS = [
    { name: 'tongGiaTriSuDung', label: 'Tổng giá trị sử dụng thuốc' },
    { name: 'thuocBietDuocGoc', label: 'Thuốc biệt dược gốc' },
    { name: 'thuocGeneric', label: 'Thuốc generic' },
    { name: 'thuocDuocLieu', label: 'Thuốc dược liệu' },
    { name: 'khangSinh', label: 'Kháng sinh' },
    { name: 'vacXin', label: 'Vắc xin' },
    { name: 'sinhPham', label: 'Sinh phẩm' },
    { name: 'thuocPhongXa', label: 'Thuốc phóng xạ và hợp chất đánh dấu' },
    { name: 'giaTriBHYT', label: 'Giá trị sử dụng thuốc BHYT' },
    { name: 'giaTriVienTro', label: 'Giá trị thuốc được viện trợ, viện trợ nhân đạo' },
] as const;

function normalizeMoneyValue(value: FormDataEntryValue | null, label: string) {
    const rawValue = String(value ?? '').trim();
    const valueToNormalize = rawValue === '' ? '0' : rawValue;
    const normalizedValue = valueToNormalize.includes(',')
        ? valueToNormalize.replace(/\./g, '').replace(',', '.')
        : /^\d{1,3}(\.\d{3})+$/.test(valueToNormalize)
            ? valueToNormalize.replace(/\./g, '')
            : valueToNormalize;

    if (!/^\d+(\.\d{1,2})?$/.test(normalizedValue)) {
        return {
            success: false as const,
            message: `${label} phải là số không âm và chỉ được có tối đa 2 chữ số thập phân. Ví dụ: 1.234,56.`,
        };
    }

    const [integerPart, decimalPart = ''] = normalizedValue.split('.');
    const trimmedInteger = integerPart.replace(/^0+(?=\d)/, '');

    if (trimmedInteger.length > 18) {
        return {
            success: false as const,
            message: `${label} vượt quá giá trị tối đa cho phép.`,
        };
    }

    return {
        success: true as const,
        value: `${trimmedInteger}.${decimalPart.padEnd(2, '0')}`,
    };
}

function parseGiaTriThuocMoneyValues(formData: FormData) {
    const values: Record<(typeof GIA_TRI_THUOC_MONEY_FIELDS)[number]['name'], string> = {
        tongGiaTriSuDung: '0.00',
        thuocBietDuocGoc: '0.00',
        thuocGeneric: '0.00',
        thuocDuocLieu: '0.00',
        khangSinh: '0.00',
        vacXin: '0.00',
        sinhPham: '0.00',
        thuocPhongXa: '0.00',
        giaTriBHYT: '0.00',
        giaTriVienTro: '0.00',
    };

    for (const field of GIA_TRI_THUOC_MONEY_FIELDS) {
        const result = normalizeMoneyValue(formData.get(field.name), field.label);

        if (!result.success) {
            return result;
        }

        values[field.name] = result.value;
    }

    return {
        success: true as const,
        values,
    };
}

export async function getBaoCaoGiaTriThuocById(reportId: string) {
    const session = await auth();
    if (!session?.user) return { message: 'Bạn chưa đăng nhập.', success: false };

    const isAdmin = session.user.role === 'ADMIN';
    if (!isAdmin && !session.user.donViId) {
        return { message: 'Bạn chưa được gán đơn vị.', success: false };
    }

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                    },
                },
            },
        });

        if (!report) {
            return { message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xem báo cáo này.', success: false };
        }

        return {
            message: 'Lấy báo cáo thành công.',
            success: true,
            data: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                tongGiaTriSuDung: report.tongGiaTriSuDung.toString(),
                thuocBietDuocGoc: report.thuocBietDuocGoc.toString(),
                thuocGeneric: report.thuocGeneric.toString(),
                thuocDuocLieu: report.thuocDuocLieu.toString(),
                khangSinh: report.khangSinh.toString(),
                vacXin: report.vacXin.toString(),
                sinhPham: report.sinhPham.toString(),
                thuocPhongXa: report.thuocPhongXa.toString(),
                giaTriBHYT: report.giaTriBHYT.toString(),
                giaTriVienTro: report.giaTriVienTro.toString(),
                tenTepDinhKem: report.tenTepDinhKem,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: report.ngayDuyet?.toISOString() ?? null,
                createdAt: report.createdAt.toISOString(),
                donVi: report.donVi,
            },
        };
    } catch (error) {
        console.error('Error getting medicine value report:', error);
        return { message: 'Lỗi khi lấy báo cáo.', success: false };
    }
}

// Create a new medicine value report (as DRAFT)
export async function createBaoCaoGiaTriThuoc(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        // Extract form data
        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);

        // Validate date range
        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }

        const parsedValues = parseGiaTriThuocMoneyValues(formData);

        if (!parsedValues.success) {
            return { message: parsedValues.message };
        }

        await prisma.baoCaoGiaTriThuoc.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao,
                tuNgay,
                denNgay,
                ...(parsedValues.values as any),
                trangThai: 'DRAFT',
            },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Tạo báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error creating medicine value report:', error);
        return { message: 'Lỗi khi tạo báo cáo. Vui lòng thử lại.' };
    }
}

// Submit a DRAFT report to admin (with optional file)
export async function submitBaoCaoGiaTriThuoc(reportId: string, formData?: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.', success: false };

        // Handle file upload if provided
        if (formData) {
            const file = formData.get('file') as File | null;
            if (file && file.size > 0) {
                // Validate file type (PDF only)
                if (file.type !== 'application/pdf') {
                    return { message: 'Chỉ chấp nhận file PDF.', success: false };
                }

                // Validate file size (max 50MB)
                const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
                if (file.size > MAX_FILE_SIZE) {
                    return { message: 'Kích thước file không được vượt quá 50MB.', success: false };
                }

                // Convert file to buffer
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);

                // Generate unique file name
                const timestamp = Date.now();
                const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const fileName = `gia-tri-thuoc/${reportId}_${timestamp}_${sanitizedName}`;

                // Upload to MinIO
                const { uploadFileToMinio } = await import('@/lib/minio-client');
                const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

                if (!uploadResult.success) {
                    return { message: 'Lỗi khi tải file lên server.', success: false };
                }

                // Update report with file info and submit
                await prisma.baoCaoGiaTriThuoc.update({
                    where: { id: reportId },
                    data: {
                        tepDinhKem: fileName,
                        tenTepDinhKem: file.name,
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            } else {
                // Submit without file
                await prisma.baoCaoGiaTriThuoc.update({
                    where: { id: reportId },
                    data: {
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            }
        } else {
            // Submit without file
            await prisma.baoCaoGiaTriThuoc.update({
                where: { id: reportId },
                data: {
                    trangThai: 'SUBMITTED',
                    trangThaiDuyet: 'PENDING',
                },
            });
        }

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Nộp báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error submitting medicine value report:', error);
        return { message: 'Lỗi khi nộp báo cáo. Vui lòng thử lại.', success: false };
    }
}

// Update a DRAFT report
export async function updateBaoCaoGiaTriThuoc(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể chỉnh sửa báo cáo ở trạng thái nháp.' };

        // Extract and validate form data
        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);

        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }

        const parsedValues = parseGiaTriThuocMoneyValues(formData);

        if (!parsedValues.success) {
            return { message: parsedValues.message };
        }

        await prisma.baoCaoGiaTriThuoc.update({
            where: { id: reportId },
            data: {
                kyBaoCao,
                tuNgay,
                denNgay,
                ...(parsedValues.values as any),
            },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Cập nhật báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error updating medicine value report:', error);
        return { message: 'Lỗi khi cập nhật báo cáo. Vui lòng thử lại.' };
    }
}

// Delete a DRAFT report (user only)
export async function deleteBaoCaoGiaTriThuoc(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể xóa báo cáo ở trạng thái nháp.' };

        await prisma.baoCaoGiaTriThuoc.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting medicine value report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Approve a report
export async function approveBaoCaoGiaTriThuoc(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể duyệt báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoGiaTriThuoc.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null,
            },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Duyệt báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error approving medicine value report:', error);
        return { message: 'Lỗi khi duyệt báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Reject a report
export async function rejectBaoCaoGiaTriThuoc(reportId: string, lyDoTuChoi: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
        return { message: 'Vui lòng nhập lý do từ chối.' };
    }

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể từ chối báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoGiaTriThuoc.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi.trim(),
                ngayDuyet: new Date(),
            },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Đã từ chối báo cáo.', success: true };
    } catch (error) {
        console.error('Error rejecting medicine value report:', error);
        return { message: 'Lỗi khi từ chối báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Delete any report
export async function adminDeleteBaoCaoGiaTriThuoc(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoGiaTriThuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };

        await prisma.baoCaoGiaTriThuoc.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/gia-tri-thuoc');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting medicine value report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// ============================================================
// Domestic Medicine Usage Report (Tình hình sử dụng thuốc trong nước) Actions
// ============================================================

// Helper function to calculate ratios
function calculateRatio(numerator: number | bigint | string, denominator: number | bigint | string): number {
    const num = typeof numerator === 'bigint' ? Number(numerator) : numerator;
    const den = typeof denominator === 'bigint' ? Number(denominator) : denominator;
    const numericNum = typeof num === 'string' ? Number(num) : num;
    const numericDen = typeof den === 'string' ? Number(den) : den;

    if (!Number.isFinite(numericDen) || numericDen === 0) return 0;
    return (numericNum / numericDen) * 100;
}

function decimalStringToCents(value: string) {
    const [integerPart, decimalPart = ''] = value.split('.');
    return BigInt(integerPart) * BigInt(100) + BigInt(decimalPart.padEnd(2, '0').slice(0, 2));
}

function parseThuocTrongNuocMoneyValues(formData: FormData) {
    const totalResult = normalizeMoneyValue(
        formData.get('tongSoTienThuoc'),
        'Tổng số tiền thuốc sử dụng tại cơ sở y tế'
    );

    if (!totalResult.success) {
        return totalResult;
    }

    const domesticResult = normalizeMoneyValue(
        formData.get('tongSoTienThuocTrongNuoc'),
        'Tổng số tiền thuốc sản xuất trong nước sử dụng tại cơ sở y tế'
    );

    if (!domesticResult.success) {
        return domesticResult;
    }

    return {
        success: true as const,
        values: {
            tongSoTienThuoc: totalResult.value,
            tongSoTienThuocTrongNuoc: domesticResult.value,
        },
    };
}

export async function getBaoCaoThuocTrongNuocById(reportId: string) {
    const session = await auth();
    if (!session?.user) return { message: 'Bạn chưa đăng nhập.', success: false };

    const isAdmin = session.user.role === 'ADMIN';
    if (!isAdmin && !session.user.donViId) {
        return { message: 'Bạn chưa được gán đơn vị.', success: false };
    }

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                    },
                },
            },
        });

        if (!report) {
            return { message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xem báo cáo này.', success: false };
        }

        return {
            message: 'Lấy báo cáo thành công.',
            success: true,
            data: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                soLuongThuocTrungThau: report.soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau: report.soLuongThuocTrongNuocTrungThau,
                tyLeMathangThuocTrongNuoc: report.tyLeMathangThuocTrongNuoc,
                tongSoTienThuoc: report.tongSoTienThuoc.toString(),
                tongSoTienThuocTrongNuoc: report.tongSoTienThuocTrongNuoc.toString(),
                tyLeGiaTriThuocTrongNuoc: report.tyLeGiaTriThuocTrongNuoc,
                tenTepDinhKem: report.tenTepDinhKem,
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: report.ngayDuyet?.toISOString() ?? null,
                createdAt: report.createdAt.toISOString(),
                donVi: report.donVi,
            },
        };
    } catch (error) {
        console.error('Error getting domestic medicine report:', error);
        return { message: 'Lỗi khi lấy báo cáo.', success: false };
    }
}

// Create a new domestic medicine usage report (as DRAFT)
export async function createBaoCaoThuocTrongNuoc(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        // Extract form data
        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);

        // Validate date range
        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }

        // Extract quantity metrics
        const soLuongThuocTrungThau = parseInt(formData.get('soLuongThuocTrungThau') as string || '0');
        const soLuongThuocTrongNuocTrungThau = parseInt(formData.get('soLuongThuocTrongNuocTrungThau') as string || '0');

        const parsedMoneyValues = parseThuocTrongNuocMoneyValues(formData);

        if (!parsedMoneyValues.success) {
            return { message: parsedMoneyValues.message };
        }

        const { tongSoTienThuoc, tongSoTienThuocTrongNuoc } = parsedMoneyValues.values;

        // Validation - all values must be non-negative
        if (soLuongThuocTrungThau < 0 || soLuongThuocTrongNuocTrungThau < 0) {
            return { message: 'Giá trị không thể âm.' };
        }

        // Validate domestic values don't exceed totals
        if (soLuongThuocTrongNuocTrungThau > soLuongThuocTrungThau) {
            return { message: 'Số lượng thuốc trong nước không thể lớn hơn tổng số lượng.' };
        }

        if (decimalStringToCents(tongSoTienThuocTrongNuoc) > decimalStringToCents(tongSoTienThuoc)) {
            return { message: 'Giá trị thuốc trong nước không thể lớn hơn tổng giá trị.' };
        }

        // Calculate ratios
        const tyLeMathangThuocTrongNuoc = calculateRatio(soLuongThuocTrongNuocTrungThau, soLuongThuocTrungThau);
        const tyLeGiaTriThuocTrongNuoc = calculateRatio(tongSoTienThuocTrongNuoc, tongSoTienThuoc);

        await prisma.baoCaoThuocTrongNuoc.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao,
                tuNgay,
                denNgay,
                soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau,
                tyLeMathangThuocTrongNuoc,
                tongSoTienThuoc: tongSoTienThuoc as any,
                tongSoTienThuocTrongNuoc: tongSoTienThuocTrongNuoc as any,
                tyLeGiaTriThuocTrongNuoc,
                trangThai: 'DRAFT',
            },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Tạo báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error creating domestic medicine report:', error);
        return { message: 'Lỗi khi tạo báo cáo. Vui lòng thử lại.' };
    }
}

// Submit a DRAFT report to admin (with optional file)
export async function submitBaoCaoThuocTrongNuoc(reportId: string, formData?: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.', success: false };

        // Handle file upload if provided
        if (formData) {
            const file = formData.get('file') as File | null;
            if (file && file.size > 0) {
                // Validate file type (PDF only)
                if (file.type !== 'application/pdf') {
                    return { message: 'Chỉ chấp nhận file PDF.', success: false };
                }

                // Validate file size (max 50MB)
                const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
                if (file.size > MAX_FILE_SIZE) {
                    return { message: 'Kích thước file không được vượt quá 50MB.', success: false };
                }

                // Convert file to buffer
                const arrayBuffer = await file.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);

                // Generate unique file name
                const timestamp = Date.now();
                const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                const fileName = `thuoc-trong-nuoc/${reportId}_${timestamp}_${sanitizedName}`;

                // Upload to MinIO
                const { uploadFileToMinio } = await import('@/lib/minio-client');
                const uploadResult = await uploadFileToMinio(fileName, buffer, 'application/pdf');

                if (!uploadResult.success) {
                    return { message: 'Lỗi khi tải file lên server.', success: false };
                }

                // Update report with file info and submit
                await prisma.baoCaoThuocTrongNuoc.update({
                    where: { id: reportId },
                    data: {
                        tepDinhKem: fileName,
                        tenTepDinhKem: file.name,
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            } else {
                // Submit without file
                await prisma.baoCaoThuocTrongNuoc.update({
                    where: { id: reportId },
                    data: {
                        trangThai: 'SUBMITTED',
                        trangThaiDuyet: 'PENDING',
                    },
                });
            }
        } else {
            // Submit without file
            await prisma.baoCaoThuocTrongNuoc.update({
                where: { id: reportId },
                data: {
                    trangThai: 'SUBMITTED',
                    trangThaiDuyet: 'PENDING',
                },
            });
        }

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Nộp báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error submitting domestic medicine report:', error);
        return { message: 'Lỗi khi nộp báo cáo. Vui lòng thử lại.', success: false };
    }
}

// Update a DRAFT report
export async function updateBaoCaoThuocTrongNuoc(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể chỉnh sửa báo cáo ở trạng thái nháp.' };

        // Extract and validate form data
        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);

        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }

        const soLuongThuocTrungThau = parseInt(formData.get('soLuongThuocTrungThau') as string || '0');
        const soLuongThuocTrongNuocTrungThau = parseInt(formData.get('soLuongThuocTrongNuocTrungThau') as string || '0');
        const parsedMoneyValues = parseThuocTrongNuocMoneyValues(formData);

        if (!parsedMoneyValues.success) {
            return { message: parsedMoneyValues.message };
        }

        const { tongSoTienThuoc, tongSoTienThuocTrongNuoc } = parsedMoneyValues.values;

        if (soLuongThuocTrungThau < 0 || soLuongThuocTrongNuocTrungThau < 0) {
            return { message: 'Giá trị không thể âm.' };
        }

        if (soLuongThuocTrongNuocTrungThau > soLuongThuocTrungThau) {
            return { message: 'Số lượng thuốc trong nước không thể lớn hơn tổng số lượng.' };
        }

        if (decimalStringToCents(tongSoTienThuocTrongNuoc) > decimalStringToCents(tongSoTienThuoc)) {
            return { message: 'Giá trị thuốc trong nước không thể lớn hơn tổng giá trị.' };
        }

        // Calculate ratios
        const tyLeMathangThuocTrongNuoc = calculateRatio(soLuongThuocTrongNuocTrungThau, soLuongThuocTrungThau);
        const tyLeGiaTriThuocTrongNuoc = calculateRatio(tongSoTienThuocTrongNuoc, tongSoTienThuoc);

        await prisma.baoCaoThuocTrongNuoc.update({
            where: { id: reportId },
            data: {
                kyBaoCao,
                tuNgay,
                denNgay,
                soLuongThuocTrungThau,
                soLuongThuocTrongNuocTrungThau,
                tyLeMathangThuocTrongNuoc,
                tongSoTienThuoc: tongSoTienThuoc as any,
                tongSoTienThuocTrongNuoc: tongSoTienThuocTrongNuoc as any,
                tyLeGiaTriThuocTrongNuoc,
            },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Cập nhật báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error updating domestic medicine report:', error);
        return { message: 'Lỗi khi cập nhật báo cáo. Vui lòng thử lại.' };
    }
}

// Delete a DRAFT report (user only)
export async function deleteBaoCaoThuocTrongNuoc(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể xóa báo cáo ở trạng thái nháp.' };

        await prisma.baoCaoThuocTrongNuoc.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting domestic medicine report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Approve a report
export async function approveBaoCaoThuocTrongNuoc(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể duyệt báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoThuocTrongNuoc.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null,
            },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Duyệt báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error approving domestic medicine report:', error);
        return { message: 'Lỗi khi duyệt báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Reject a report
export async function rejectBaoCaoThuocTrongNuoc(reportId: string, lyDoTuChoi: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
        return { message: 'Vui lòng nhập lý do từ chối.' };
    }

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể từ chối báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoThuocTrongNuoc.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi.trim(),
                ngayDuyet: new Date(),
            },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Đã từ chối báo cáo.', success: true };
    } catch (error) {
        console.error('Error rejecting domestic medicine report:', error);
        return { message: 'Lỗi khi từ chối báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Delete any report
export async function adminDeleteBaoCaoThuocTrongNuoc(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoThuocTrongNuoc.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };

        await prisma.baoCaoThuocTrongNuoc.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/thuoc-trong-nuoc');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting domestic medicine report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// ============================================================
// Supply System Report (Hệ thống cung ứng) Actions
// ============================================================

// Create a new supply system report (as DRAFT)
export async function createBaoCaoHeThongCungUng(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        // Extract form data
        const soLuongTinhDenNgay = new Date(formData.get('soLuongTinhDenNgay') as string);
        const ngayBaoCao = new Date(formData.get('ngayBaoCao') as string);

        // Validate dates
        if (!soLuongTinhDenNgay || !ngayBaoCao) {
            return { message: 'Vui lòng điền đầy đủ thông tin ngày.' };
        }

        // Extract numeric fields
        const soCoSoBanBuon = parseInt(formData.get('soCoSoBanBuon') as string || '0');
        const tongSoCoSoBanLe = parseInt(formData.get('tongSoCoSoBanLe') as string || '0');
        const soNhaThuoc = parseInt(formData.get('soNhaThuoc') as string || '0');
        const soQuayThuoc = parseInt(formData.get('soQuayThuoc') as string || '0');
        const soTuThuoc = parseInt(formData.get('soTuThuoc') as string || '0');
        const soCoSoBanLeTren10kDan = parseFloat(formData.get('soCoSoBanLeTren10kDan') as string || '0');

        const soCoSoSanXuatMyPham = parseInt(formData.get('soCoSoSanXuatMyPham') as string || '0');
        const soPhieuCongBo = parseInt(formData.get('soPhieuCongBo') as string || '0');
        const giaTriMyPham = BigInt(formData.get('giaTriMyPham') as string || '0');

        const tienSyDuocCK2 = parseInt(formData.get('tienSyDuocCK2') as string || '0');
        const thacSyDuocCK1 = parseInt(formData.get('thacSyDuocCK1') as string || '0');
        const duocSyDaiHoc = parseInt(formData.get('duocSyDaiHoc') as string || '0');
        const duocSyTrungCapKyThuat = parseInt(formData.get('duocSyTrungCapKyThuat') as string || '0');
        const duocTa = parseInt(formData.get('duocTa') as string || '0');
        const duocSyDHTren10kDan = parseFloat(formData.get('duocSyDHTren10kDan') as string || '0');

        // Validation - all values must be non-negative
        if (soCoSoBanBuon < 0 || tongSoCoSoBanLe < 0 || soNhaThuoc < 0 || soQuayThuoc < 0 ||
            soTuThuoc < 0 || soCoSoBanLeTren10kDan < 0 || soCoSoSanXuatMyPham < 0 ||
            soPhieuCongBo < 0 || giaTriMyPham < 0 || tienSyDuocCK2 < 0 || thacSyDuocCK1 < 0 ||
            duocSyDaiHoc < 0 || duocSyTrungCapKyThuat < 0 || duocTa < 0 || duocSyDHTren10kDan < 0) {
            return { message: 'Giá trị không thể âm.' };
        }

        await prisma.baoCaoHeThongCungUng.create({
            data: {
                donViId: session.user.donViId,
                soLuongTinhDenNgay,
                ngayBaoCao,
                soCoSoBanBuon,
                tongSoCoSoBanLe,
                soNhaThuoc,
                soQuayThuoc,
                soTuThuoc,
                soCoSoBanLeTren10kDan,
                soCoSoSanXuatMyPham,
                soPhieuCongBo,
                giaTriMyPham,
                tienSyDuocCK2,
                thacSyDuocCK1,
                duocSyDaiHoc,
                duocSyTrungCapKyThuat,
                duocTa,
                duocSyDHTren10kDan,
                trangThai: 'DRAFT',
            },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Tạo báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error creating supply system report:', error);
        return { message: 'Lỗi khi tạo báo cáo. Vui lòng thử lại.' };
    }
}

// Update a DRAFT report
export async function updateBaoCaoHeThongCungUng(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể chỉnh sửa báo cáo ở trạng thái nháp.' };

        // Extract and validate form data
        const soLuongTinhDenNgay = new Date(formData.get('soLuongTinhDenNgay') as string);
        const ngayBaoCao = new Date(formData.get('ngayBaoCao') as string);

        if (!soLuongTinhDenNgay || !ngayBaoCao) {
            return { message: 'Vui lòng điền đầy đủ thông tin ngày.' };
        }

        const soCoSoBanBuon = parseInt(formData.get('soCoSoBanBuon') as string || '0');
        const tongSoCoSoBanLe = parseInt(formData.get('tongSoCoSoBanLe') as string || '0');
        const soNhaThuoc = parseInt(formData.get('soNhaThuoc') as string || '0');
        const soQuayThuoc = parseInt(formData.get('soQuayThuoc') as string || '0');
        const soTuThuoc = parseInt(formData.get('soTuThuoc') as string || '0');
        const soCoSoBanLeTren10kDan = parseFloat(formData.get('soCoSoBanLeTren10kDan') as string || '0');

        const soCoSoSanXuatMyPham = parseInt(formData.get('soCoSoSanXuatMyPham') as string || '0');
        const soPhieuCongBo = parseInt(formData.get('soPhieuCongBo') as string || '0');
        const giaTriMyPham = BigInt(formData.get('giaTriMyPham') as string || '0');

        const tienSyDuocCK2 = parseInt(formData.get('tienSyDuocCK2') as string || '0');
        const thacSyDuocCK1 = parseInt(formData.get('thacSyDuocCK1') as string || '0');
        const duocSyDaiHoc = parseInt(formData.get('duocSyDaiHoc') as string || '0');
        const duocSyTrungCapKyThuat = parseInt(formData.get('duocSyTrungCapKyThuat') as string || '0');
        const duocTa = parseInt(formData.get('duocTa') as string || '0');
        const duocSyDHTren10kDan = parseFloat(formData.get('duocSyDHTren10kDan') as string || '0');

        if (soCoSoBanBuon < 0 || tongSoCoSoBanLe < 0 || soNhaThuoc < 0 || soQuayThuoc < 0 ||
            soTuThuoc < 0 || soCoSoBanLeTren10kDan < 0 || soCoSoSanXuatMyPham < 0 ||
            soPhieuCongBo < 0 || giaTriMyPham < 0 || tienSyDuocCK2 < 0 || thacSyDuocCK1 < 0 ||
            duocSyDaiHoc < 0 || duocSyTrungCapKyThuat < 0 || duocTa < 0 || duocSyDHTren10kDan < 0) {
            return { message: 'Giá trị không thể âm.' };
        }

        await prisma.baoCaoHeThongCungUng.update({
            where: { id: reportId },
            data: {
                soLuongTinhDenNgay,
                ngayBaoCao,
                soCoSoBanBuon,
                tongSoCoSoBanLe,
                soNhaThuoc,
                soQuayThuoc,
                soTuThuoc,
                soCoSoBanLeTren10kDan,
                soCoSoSanXuatMyPham,
                soPhieuCongBo,
                giaTriMyPham,
                tienSyDuocCK2,
                thacSyDuocCK1,
                duocSyDaiHoc,
                duocSyTrungCapKyThuat,
                duocTa,
                duocSyDHTren10kDan,
            },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Cập nhật báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error updating supply system report:', error);
        return { message: 'Lỗi khi cập nhật báo cáo. Vui lòng thử lại.' };
    }
}

// Delete a DRAFT report (user only)
export async function deleteBaoCaoHeThongCungUng(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể xóa báo cáo ở trạng thái nháp.' };

        await prisma.baoCaoHeThongCungUng.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting supply system report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// Submit a DRAFT report to admin
export async function submitBaoCaoHeThongCungUng(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.', success: false };

        await prisma.baoCaoHeThongCungUng.update({
            where: { id: reportId },
            data: {
                trangThai: 'SUBMITTED',
                trangThaiDuyet: 'PENDING',
            },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Nộp báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error submitting supply system report:', error);
        return { message: 'Lỗi khi nộp báo cáo. Vui lòng thử lại.', success: false };
    }
}

// Admin: Approve a report
export async function approveBaoCaoHeThongCungUng(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể duyệt báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoHeThongCungUng.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null,
            },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Duyệt báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error approving supply system report:', error);
        return { message: 'Lỗi khi duyệt báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Reject a report
export async function rejectBaoCaoHeThongCungUng(reportId: string, lyDoTuChoi: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
        return { message: 'Vui lòng nhập lý do từ chối.' };
    }

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể từ chối báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoHeThongCungUng.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi.trim(),
                ngayDuyet: new Date(),
            },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Đã từ chối báo cáo.', success: true };
    } catch (error) {
        console.error('Error rejecting supply system report:', error);
        return { message: 'Lỗi khi từ chối báo cáo. Vui lòng thử lại.' };
    }
}

// Admin: Delete any report
export async function adminDeleteBaoCaoHeThongCungUng(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoHeThongCungUng.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };

        await prisma.baoCaoHeThongCungUng.delete({
            where: { id: reportId },
        });

        revalidatePath('/bao-cao/tt25/he-thong-cung-ung');
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting supply system report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

// ============================================================
// Medicine Quality Report (Chất lượng thuốc, nguyên liệu làm thuốc) Actions
// ============================================================

const CHAT_LUONG_ROUTE = '/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu';

function isValidDate(value: Date) {
    return !Number.isNaN(value.getTime());
}

function parseChatLuongDataFromForm(formData: FormData): { data?: ChatLuongData; message?: string } {
    const rawValue = formData.get('duLieu');
    if (typeof rawValue !== 'string') {
        return { message: 'Dữ liệu bảng báo cáo không hợp lệ.' };
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(rawValue);
    } catch {
        return { message: 'Dữ liệu bảng báo cáo không hợp lệ.' };
    }

    const source = parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : {};
    const data = createEmptyChatLuongData();

    for (const row of CHAT_LUONG_ROWS) {
        const sourceRow = source[row.key];
        const rowValues = sourceRow && typeof sourceRow === 'object' ? sourceRow as Record<string, unknown> : {};

        for (const column of CHAT_LUONG_COLUMNS) {
            const numericValue = Number(rowValues[column.key] ?? 0);
            if (!Number.isFinite(numericValue) || numericValue < 0) {
                return { message: 'Dữ liệu bảng báo cáo phải là số không âm.' };
            }
            if (row.valueType === 'percent' && numericValue > 100) {
                return { message: 'Tỷ lệ phần trăm không được lớn hơn 100%.' };
            }
            data[row.key][column.key] = numericValue;
        }
    }

    return { data };
}

export async function createBaoCaoChatLuongThuocNguyenLieu(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);
        const parsedData = parseChatLuongDataFromForm(formData);

        if (kyBaoCao !== 'KY_1' && kyBaoCao !== 'KY_2') {
            return { message: 'Kỳ báo cáo không hợp lệ.' };
        }
        if (!isValidDate(tuNgay) || !isValidDate(denNgay)) {
            return { message: 'Vui lòng điền đầy đủ thông tin ngày.' };
        }
        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }
        if (!parsedData.data) {
            return { message: parsedData.message || 'Dữ liệu bảng báo cáo không hợp lệ.' };
        }

        await prisma.baoCaoChatLuongThuocNguyenLieu.create({
            data: {
                donViId: session.user.donViId,
                kyBaoCao,
                tuNgay,
                denNgay,
                duLieu: parsedData.data,
                trangThai: 'DRAFT',
            },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Tạo báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error creating medicine quality report:', error);
        return { message: 'Lỗi khi tạo báo cáo. Vui lòng thử lại.' };
    }
}

export async function getBaoCaoChatLuongThuocNguyenLieuById(reportId: string) {
    const session = await auth();
    if (!session?.user) return { message: 'Bạn chưa đăng nhập.', success: false };

    const isAdmin = session.user.role === 'ADMIN';
    if (!isAdmin && !session.user.donViId) {
        return { message: 'Bạn chưa được gán đơn vị.', success: false };
    }

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findFirst({
            where: {
                id: reportId,
                ...(isAdmin ? {} : { donViId: session.user.donViId }),
            },
            include: {
                donVi: {
                    select: {
                        tenDonVi: true,
                    },
                },
            },
        });

        if (!report) {
            return { message: 'Không tìm thấy báo cáo hoặc bạn không có quyền xem báo cáo này.', success: false };
        }

        return {
            message: 'Lấy báo cáo thành công.',
            success: true,
            data: {
                id: report.id,
                kyBaoCao: report.kyBaoCao,
                tuNgay: report.tuNgay.toISOString(),
                denNgay: report.denNgay.toISOString(),
                duLieu: normalizeChatLuongData(report.duLieu),
                trangThai: report.trangThai,
                trangThaiDuyet: report.trangThaiDuyet,
                lyDoTuChoi: report.lyDoTuChoi,
                ngayDuyet: report.ngayDuyet?.toISOString() ?? null,
                createdAt: report.createdAt.toISOString(),
                donVi: report.donVi,
            },
        };
    } catch (error) {
        console.error('Error getting medicine quality report:', error);
        return { message: 'Lỗi khi lấy báo cáo.', success: false };
    }
}

export async function updateBaoCaoChatLuongThuocNguyenLieu(reportId: string, formData: FormData) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể chỉnh sửa báo cáo ở trạng thái nháp.' };

        const kyBaoCao = formData.get('kyBaoCao') as string;
        const tuNgay = new Date(formData.get('tuNgay') as string);
        const denNgay = new Date(formData.get('denNgay') as string);
        const parsedData = parseChatLuongDataFromForm(formData);

        if (kyBaoCao !== 'KY_1' && kyBaoCao !== 'KY_2') {
            return { message: 'Kỳ báo cáo không hợp lệ.' };
        }
        if (!isValidDate(tuNgay) || !isValidDate(denNgay)) {
            return { message: 'Vui lòng điền đầy đủ thông tin ngày.' };
        }
        if (tuNgay >= denNgay) {
            return { message: 'Ngày kết thúc phải sau ngày bắt đầu.' };
        }
        if (!parsedData.data) {
            return { message: parsedData.message || 'Dữ liệu bảng báo cáo không hợp lệ.' };
        }

        await prisma.baoCaoChatLuongThuocNguyenLieu.update({
            where: { id: reportId },
            data: {
                kyBaoCao,
                tuNgay,
                denNgay,
                duLieu: parsedData.data,
            },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Cập nhật báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error updating medicine quality report:', error);
        return { message: 'Lỗi khi cập nhật báo cáo. Vui lòng thử lại.' };
    }
}

export async function submitBaoCaoChatLuongThuocNguyenLieu(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.', success: false };

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.', success: false };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.', success: false };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể nộp báo cáo ở trạng thái nháp.', success: false };

        await prisma.baoCaoChatLuongThuocNguyenLieu.update({
            where: { id: reportId },
            data: {
                trangThai: 'SUBMITTED',
                trangThaiDuyet: 'PENDING',
            },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Nộp báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error submitting medicine quality report:', error);
        return { message: 'Lỗi khi nộp báo cáo. Vui lòng thử lại.', success: false };
    }
}

export async function deleteBaoCaoChatLuongThuocNguyenLieu(reportId: string) {
    const session = await auth();
    if (!session?.user?.donViId) return { message: 'Bạn chưa đăng nhập.' };

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.donViId !== session.user.donViId) return { message: 'Bạn không có quyền thao tác báo cáo này.' };
        if (report.trangThai !== 'DRAFT') return { message: 'Chỉ có thể xóa báo cáo ở trạng thái nháp.' };

        await prisma.baoCaoChatLuongThuocNguyenLieu.delete({
            where: { id: reportId },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting medicine quality report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}

export async function approveBaoCaoChatLuongThuocNguyenLieu(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể duyệt báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoChatLuongThuocNguyenLieu.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'APPROVED',
                ngayDuyet: new Date(),
                lyDoTuChoi: null,
            },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Duyệt báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error approving medicine quality report:', error);
        return { message: 'Lỗi khi duyệt báo cáo. Vui lòng thử lại.' };
    }
}

export async function rejectBaoCaoChatLuongThuocNguyenLieu(reportId: string, lyDoTuChoi: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    if (!lyDoTuChoi || lyDoTuChoi.trim() === '') {
        return { message: 'Vui lòng nhập lý do từ chối.' };
    }

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };
        if (report.trangThai !== 'SUBMITTED' || report.trangThaiDuyet !== 'PENDING') {
            return { message: 'Chỉ có thể từ chối báo cáo đã nộp và đang chờ duyệt.' };
        }

        await prisma.baoCaoChatLuongThuocNguyenLieu.update({
            where: { id: reportId },
            data: {
                trangThaiDuyet: 'REJECTED',
                lyDoTuChoi: lyDoTuChoi.trim(),
                ngayDuyet: new Date(),
            },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Đã từ chối báo cáo.', success: true };
    } catch (error) {
        console.error('Error rejecting medicine quality report:', error);
        return { message: 'Lỗi khi từ chối báo cáo. Vui lòng thử lại.' };
    }
}

export async function adminDeleteBaoCaoChatLuongThuocNguyenLieu(reportId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        const report = await prisma.baoCaoChatLuongThuocNguyenLieu.findUnique({
            where: { id: reportId },
        });

        if (!report) return { message: 'Không tìm thấy báo cáo.' };

        await prisma.baoCaoChatLuongThuocNguyenLieu.delete({
            where: { id: reportId },
        });

        revalidatePath(CHAT_LUONG_ROUTE);
        return { message: 'Xóa báo cáo thành công!', success: true };
    } catch (error) {
        console.error('Error deleting medicine quality report:', error);
        return { message: 'Lỗi khi xóa báo cáo. Vui lòng thử lại.' };
    }
}
