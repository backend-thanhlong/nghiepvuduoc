'use client';

import { useState, useTransition } from 'react';
import { Send, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import { submitBaoCaoThuocTrongNuoc, deleteBaoCaoThuocTrongNuoc } from '@/lib/actions/bao-cao';
import { toast } from 'sonner';
import FileUploadModal from './FileUploadModal';

interface UserReportActionsThuocTrongNuocProps {
    reportId: string;
    trangThai: string;
}

export default function UserReportActionsThuocTrongNuoc({
    reportId,
    trangThai,
}: UserReportActionsThuocTrongNuocProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [showFileUploadModal, setShowFileUploadModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    // Only show actions for DRAFT reports
    const isDraft = trangThai === 'DRAFT';
    if (!isDraft) return null;

    const handleSubmitWithFile = async (file: File | null) => {
        startTransition(async () => {
            const formData = new FormData();
            if (file) {
                formData.append('file', file);
            }

            const result = await submitBaoCaoThuocTrongNuoc(reportId, formData);
            if (result.success) {
                toast.success(result.message);
                setShowFileUploadModal(false);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const handleDelete = () => {
        startTransition(async () => {
            const result = await deleteBaoCaoThuocTrongNuoc(reportId);
            if (result.success) {
                toast.success(result.message);
                setShowDeleteDialog(false);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const handleEdit = () => {
        router.push(`/bao-cao/tt25/thuoc-trong-nuoc/edit/${reportId}`);
    };

    return (
        <div className="flex items-center gap-2">
            {/* Submit Button */}
            <Button
                size="sm"
                variant="default"
                onClick={() => setShowFileUploadModal(true)}
                disabled={isPending}
                className="bg-blue-600 hover:bg-blue-700"
            >
                <Send className="h-4 w-4 mr-1" />
                Nộp báo cáo
            </Button>

            {/* Edit Button */}
            <Button
                size="sm"
                variant="outline"
                onClick={handleEdit}
                disabled={isPending}
                className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
            >
                <Pencil className="h-4 w-4 mr-1" />
                Sửa
            </Button>

            {/* Delete Button */}
            <Button
                size="sm"
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                disabled={isPending}
            >
                <Trash2 className="h-4 w-4 mr-1" />
                Xóa
            </Button>

            {/* File Upload Modal */}
            <FileUploadModal
                isOpen={showFileUploadModal}
                onClose={() => setShowFileUploadModal(false)}
                onSubmit={handleSubmitWithFile}
                isLoading={isPending}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa báo cáo này? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isPending}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isPending ? 'Đang xử lý...' : 'Xóa báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
