'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

// ============================================================
// Legal Normative Documents (Văn bản quy phạm pháp luật) Actions
// ============================================================

// Get all legal normative documents (sorted by issue date, newest first)
export async function getVanBanQuyPhamPhapLuat() {
    try {
        const documents = await prisma.vanBanQuyPhamPhapLuat.findMany({
            orderBy: {
                ngayBanHanh: 'desc',
            },
        });
        return documents;
    } catch (error) {
        console.error('Error fetching legal normative documents:', error);
        return [];
    }
}

// Create a new legal normative document (Admin only)
export async function createVanBanQuyPhamPhapLuat(prevState: any, formData: FormData) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        // Extract form data
        const kyHieu = formData.get('kyHieu') as string;
        const trichYeu = formData.get('trichYeu') as string;
        const coQuanBanHanh = formData.get('coQuanBanHanh') as string;
        const ngayBanHanh = new Date(formData.get('ngayBanHanh') as string);

        // Validation
        if (!kyHieu || !trichYeu || !coQuanBanHanh || !ngayBanHanh) {
            return { message: 'Vui lòng điền đầy đủ thông tin.' };
        }

        // Validate date
        if (isNaN(ngayBanHanh.getTime())) {
            return { message: 'Ngày ban hành không hợp lệ.' };
        }

        console.log('[createVanBanQuyPhamPhapLuat] User role:', session?.user?.role);
        console.log('[createVanBanQuyPhamPhapLuat] Data:', { kyHieu, trichYeu, coQuanBanHanh, ngayBanHanh });

        // Handle file upload if provided
        const file = formData.get('file') as File | null;
        let tepDinhKem: string | null = null;
        let tenTepDinhKem: string | null = null;

        if (file && file.size > 0) {
            // Validate file type (PDF, DOC, DOCX)
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(file.type)) {
                return { message: 'Chỉ chấp nhận file PDF, DOC, DOCX.', success: false };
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
            const fileName = `van-ban-quy-pham-phap-luat/${timestamp}_${sanitizedName}`;

            // Upload to MinIO
            const { uploadFileToMinio } = await import('@/lib/minio-client');
            const uploadResult = await uploadFileToMinio(fileName, buffer, file.type);

            if (!uploadResult.success) {
                return { message: 'Lỗi khi tải file lên server.', success: false };
            }

            tepDinhKem = fileName;
            tenTepDinhKem = file.name;
        }

        // Create document
        await prisma.vanBanQuyPhamPhapLuat.create({
            data: {
                kyHieu,
                trichYeu,
                coQuanBanHanh,
                ngayBanHanh,
                tepDinhKem,
                tenTepDinhKem,
            },
        });

        revalidatePath('/van-ban/quy-pham-phap-luat');
        return { message: 'Tạo văn bản thành công!', success: true };
    } catch (error) {
        console.error('Error creating legal normative document:', error);
        return { message: 'Lỗi khi tạo văn bản. Vui lòng thử lại.' };
    }
}

// Update a legal normative document (Admin only)
export async function updateVanBanQuyPhamPhapLuat(documentId: string, formData: FormData) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        // Extract form data
        const kyHieu = formData.get('kyHieu') as string;
        const trichYeu = formData.get('trichYeu') as string;
        const coQuanBanHanh = formData.get('coQuanBanHanh') as string;
        const ngayBanHanh = new Date(formData.get('ngayBanHanh') as string);

        // Validation
        if (!kyHieu || !trichYeu || !coQuanBanHanh || !ngayBanHanh) {
            return { message: 'Vui lòng điền đầy đủ thông tin.' };
        }

        // Get existing document
        const existing = await prisma.vanBanQuyPhamPhapLuat.findUnique({
            where: { id: documentId },
        });

        if (!existing) return { message: 'Không tìm thấy văn bản.' };

        // Handle file upload if provided (optional replacement)
        const file = formData.get('file') as File | null;
        let tepDinhKem = existing.tepDinhKem;
        let tenTepDinhKem = existing.tenTepDinhKem;

        if (file && file.size > 0) {
            // Validate file type
            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(file.type)) {
                return { message: 'Chỉ chấp nhận file PDF, DOC, DOCX.', success: false };
            }

            // Validate file size
            const MAX_FILE_SIZE = 50 * 1024 * 1024;
            if (file.size > MAX_FILE_SIZE) {
                return { message: 'Kích thước file không được vượt quá 50MB.', success: false };
            }

            // Delete old file from MinIO if exists
            if (existing.tepDinhKem) {
                const { deleteFileFromMinio } = await import('@/lib/minio-client');
                await deleteFileFromMinio(existing.tepDinhKem);
            }

            // Upload new file
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const timestamp = Date.now();
            const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
            const fileName = `van-ban-quy-pham-phap-luat/${timestamp}_${sanitizedName}`;

            const { uploadFileToMinio } = await import('@/lib/minio-client');
            const uploadResult = await uploadFileToMinio(fileName, buffer, file.type);

            if (!uploadResult.success) {
                return { message: 'Lỗi khi tải file lên server.', success: false };
            }

            tepDinhKem = fileName;
            tenTepDinhKem = file.name;
        }

        // Update document
        await prisma.vanBanQuyPhamPhapLuat.update({
            where: { id: documentId },
            data: {
                kyHieu,
                trichYeu,
                coQuanBanHanh,
                ngayBanHanh,
                tepDinhKem,
                tenTepDinhKem,
            },
        });

        revalidatePath('/van-ban/quy-pham-phap-luat');
        return { message: 'Cập nhật văn bản thành công!', success: true };
    } catch (error) {
        console.error('Error updating legal normative document:', error);
        return { message: 'Lỗi khi cập nhật văn bản. Vui lòng thử lại.' };
    }
}

// Delete a legal normative document (Admin only)
export async function deleteVanBanQuyPhamPhapLuat(documentId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') return { message: 'Bạn không có quyền thực hiện thao tác này.' };

    try {
        // Get document to check for file
        const document = await prisma.vanBanQuyPhamPhapLuat.findUnique({
            where: { id: documentId },
        });

        if (!document) return { message: 'Không tìm thấy văn bản.' };

        // Delete file from MinIO if exists
        if (document.tepDinhKem) {
            const { deleteFileFromMinio } = await import('@/lib/minio-client');
            await deleteFileFromMinio(document.tepDinhKem);
        }

        // Delete document from database
        await prisma.vanBanQuyPhamPhapLuat.delete({
            where: { id: documentId },
        });

        revalidatePath('/van-ban/quy-pham-phap-luat');
        return { message: 'Xóa văn bản thành công!', success: true };
    } catch (error) {
        console.error('Error deleting legal normative document:', error);
        return { message: 'Lỗi khi xóa văn bản. Vui lòng thử lại.' };
    }
}

// Download a document file
export async function downloadVanBanQuyPhamPhapLuat(documentId: string) {
    try {
        const document = await prisma.vanBanQuyPhamPhapLuat.findUnique({
            where: { id: documentId },
        });

        if (!document || !document.tepDinhKem) {
            return { message: 'Không tìm thấy file đính kèm.', success: false };
        }

        const { getFileUrl } = await import('@/lib/minio-client');
        const urlResult = await getFileUrl(document.tepDinhKem);

        if (!urlResult.success || !urlResult.url) {
            return { message: 'Lỗi khi lấy link tải file.', success: false };
        }

        return { success: true, url: urlResult.url, fileName: document.tenTepDinhKem || 'document' };
    } catch (error) {
        console.error('Error downloading document:', error);
        return { message: 'Lỗi khi tải file. Vui lòng thử lại.', success: false };
    }
}
