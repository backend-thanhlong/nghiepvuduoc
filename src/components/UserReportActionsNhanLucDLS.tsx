'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Eye, Loader2, Send, Pencil, Trash2, Printer } from 'lucide-react';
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
import { submitBaoCaoNhanLucDLS, deleteBaoCaoNhanLucDLS, getBaoCaoNhanLucDLSById } from '@/lib/actions/bao-cao';
import { toast } from 'sonner';
import NhanLucDLSReportViewDialog from './NhanLucDLSReportViewDialog';

interface UserReportActionsNhanLucDLSProps {
    reportId: string;
    trangThai: string;
}

export default function UserReportActionsNhanLucDLS({
    reportId,
    trangThai,
}: UserReportActionsNhanLucDLSProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [isViewLoading, setIsViewLoading] = useState(false);
    const [showViewDialog, setShowViewDialog] = useState(false);
    const [reportData, setReportData] = useState<any | null>(null);
    const [showSubmitDialog, setShowSubmitDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const isDraft = trangThai === 'DRAFT';

    const handleView = async () => {
        setShowViewDialog(true);
        setIsViewLoading(true);

        try {
            const result = await getBaoCaoNhanLucDLSById(reportId);
            if (result.success && result.data) {
                setReportData(result.data);
            } else {
                toast.error(result.message || 'Không thể tải báo cáo');
                setShowViewDialog(false);
            }
        } catch (error) {
            console.error('Error loading workforce report:', error);
            toast.error('Có lỗi xảy ra khi tải báo cáo');
            setShowViewDialog(false);
        } finally {
            setIsViewLoading(false);
        }
    };

    const handleSubmit = () => {
        startTransition(async () => {
            const result = await submitBaoCaoNhanLucDLS(reportId);
            if (result.success) {
                toast.success(result.message);
                setShowSubmitDialog(false);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const handleDelete = () => {
        startTransition(async () => {
            const result = await deleteBaoCaoNhanLucDLS(reportId);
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
        router.push(`/bao-cao/tt25/nhan-luc-dls/edit/${reportId}`);
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                asChild
                size="sm"
                variant="outline"
                className="border-slate-300 text-slate-700 hover:bg-slate-50"
            >
                <Link href={`/bao-cao/tt25/nhan-luc-dls/in/${reportId}`}>
                    <Printer className="h-4 w-4 mr-1" />
                    In
                </Link>
            </Button>

            <Button
                size="sm"
                variant="outline"
                onClick={handleView}
                disabled={isViewLoading}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
                {isViewLoading ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                    <Eye className="h-4 w-4 mr-1" />
                )}
                Xem
            </Button>

            {/* Submit Button */}
            {isDraft && (
                <Button
                    size="sm"
                    variant="default"
                    onClick={() => setShowSubmitDialog(true)}
                    disabled={isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                >
                    <Send className="h-4 w-4 mr-1" />
                    Nộp báo cáo
                </Button>
            )}

            {/* Edit Button */}
            {isDraft && (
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
            )}

            {/* Delete Button */}
            {isDraft && (
                <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={isPending}
                >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Xóa
                </Button>
            )}

            <NhanLucDLSReportViewDialog
                open={showViewDialog}
                onOpenChange={setShowViewDialog}
                report={reportData}
                isLoading={isViewLoading}
            />

            {/* Submit Confirmation Dialog */}
            <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận nộp báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn nộp báo cáo này? Sau khi nộp, bạn không thể chỉnh sửa cho đến khi được quản trị viên duyệt hoặc từ chối.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleSubmit}
                            disabled={isPending}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {isPending ? 'Đang nộp...' : 'Nộp báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
