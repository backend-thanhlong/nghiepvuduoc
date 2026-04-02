'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { approveBaoCaoHeThongCungUng, rejectBaoCaoHeThongCungUng, adminDeleteBaoCaoHeThongCungUng } from '@/lib/actions/bao-cao';
import { Button } from '@/components/ui/button';
import { Check, X, Trash2 } from 'lucide-react';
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

export default function AdminReportActionsHeThongCungUng({ reportId, trangThaiDuyet, isAdmin }: { reportId: string; trangThaiDuyet: string; isAdmin: boolean }) {
    const router = useRouter();
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    if (!isAdmin) return null;

    const handleApprove = async () => {
        setIsApproving(true);
        const result = await approveBaoCaoHeThongCungUng(reportId);
        setIsApproving(false);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.message);
        }
    };

    const handleReject = async () => {
        if (!rejectReason.trim()) {
            alert('Vui lòng nhập lý do từ chối');
            return;
        }
        setIsRejecting(true);
        const result = await rejectBaoCaoHeThongCungUng(reportId, rejectReason);
        setIsRejecting(false);
        if (result.success) {
            setRejectReason('');
            router.refresh();
        } else {
            alert(result.message);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        const result = await adminDeleteBaoCaoHeThongCungUng(reportId);
        setIsDeleting(false);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.message);
        }
    };

    return (
        <div className="flex gap-2 flex-wrap">
            {/* Approve Button - Show only for PENDING */}
            {trangThaiDuyet === 'PENDING' && (
                <Button variant="default" size="sm" className="gap-2 bg-green-600 hover:bg-green-700" onClick={handleApprove} disabled={isApproving}>
                    <Check className="h-4 w-4" />
                    {isApproving ? 'Đang duyệt...' : 'Duyệt'}
                </Button>
            )}

            {/* Reject Button - Show only for PENDING */}
            {trangThaiDuyet === 'PENDING' && (
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" className="gap-2" disabled={isRejecting}>
                            <X className="h-4 w-4" />
                            Từ chối
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Từ chối báo cáo</AlertDialogTitle>
                            <AlertDialogDescription>
                                Vui lòng nhập lý do từ chối báo cáo này:
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-2">
                            <textarea
                                className="w-full border border-gray-300 rounded-md p-2 min-h-[100px]"
                                placeholder="Nhập lý do từ chối..."
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                            />
                        </div>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction onClick={handleReject} className="bg-red-600 hover:bg-red-700">
                                {isRejecting ? 'Đang từ chối...' : 'Từ chối'}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            {/* Delete Button - Always show for admin */}
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2" disabled={isDeleting}>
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
        </div>
    );
}
