'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteBaoCaoHeThongCungUng, submitBaoCaoHeThongCungUng } from '@/lib/actions/bao-cao';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Send } from 'lucide-react';
import Link from 'next/link';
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
} from "@/components/ui/alert-dialog";

export default function UserReportActionsHeThongCungUng({ reportId, trangThai }: { reportId: string; trangThai: string }) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        const result = await deleteBaoCaoHeThongCungUng(reportId);
        setIsDeleting(false);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.message);
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const result = await submitBaoCaoHeThongCungUng(reportId);
        setIsSubmitting(false);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.message);
        }
    };

    // Show actions only for DRAFT reports
    if (trangThai !== 'DRAFT') {
        return null;
    }

    return (
        <div className="flex gap-2 flex-wrap">
            {/* Edit Button */}
            <Link href={`/bao-cao/tt25/he-thong-cung-ung/edit/${reportId}`}>
                <Button variant="outline" size="sm" className="gap-2">
                    <Pencil className="h-4 w-4" />
                    Sửa
                </Button>
            </Link>

            {/* Delete Button */}
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="gap-2" disabled={isDeleting}>
                        <Trash2 className="h-4 w-4" />
                        Xóa
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa báo cáo này? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            {isDeleting ? 'Đang xóa...' : 'Xóa'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Submit Button */}
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="default" size="sm" className="gap-2 bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
                        <Send className="h-4 w-4" />
                        Nộp
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận nộp báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn nộp báo cáo này? Sau khi nộp, bạn không thể chỉnh sửa cho đến khi được quản trị viên duyệt hoặc từ chối.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                            {isSubmitting ? 'Đang nộp...' : 'Nộp báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
