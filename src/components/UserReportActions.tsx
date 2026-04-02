'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Edit, Loader2 } from 'lucide-react';
import { deleteBaoCao } from '@/lib/actions/bao-cao-co-so-kcb';
import { useRouter } from 'next/navigation';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface UserReportActionsProps {
    reportId: string;
    onEdit?: () => void;
}

export default function UserReportActions({ reportId, onEdit }: UserReportActionsProps) {
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        try {
            setLoading(true);
            const result = await deleteBaoCao(reportId);

            if (result.success) {
                setOpen(false);
                router.refresh();
                alert(result.message || 'Đã xóa báo cáo thành công!');
            } else {
                alert(result.message || 'Có lỗi xảy ra khi xóa báo cáo');
            }
        } catch (error) {
            console.error('Error deleting report:', error);
            alert('Có lỗi xảy ra khi xóa báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = () => {
        if (onEdit) {
            onEdit();
        } else {
            // Scroll to the form at the top of the page
            window.scrollTo({ top: 0, behavior: 'smooth' });
            // Trigger edit mode by dispatching a custom event
            window.dispatchEvent(new CustomEvent('editReport', { detail: { reportId } }));
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            {/* Edit Button */}
            <Button
                variant="outline"
                size="sm"
                onClick={handleEdit}
                className="border-blue-300 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
            >
                <Edit className="h-4 w-4 mr-1.5" />
                Sửa
            </Button>

            {/* Delete Button */}
            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogTrigger asChild>
                    <Button
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                        <Trash2 className="h-4 w-4 mr-1.5" />
                        Xóa
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa báo cáo này không? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={loading}>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={loading}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang xóa...
                                </>
                            ) : (
                                'Xóa báo cáo'
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
