'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Check, X, Trash2, Printer } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { approveBaoCaoNhanLucDLS, rejectBaoCaoNhanLucDLS, adminDeleteBaoCaoNhanLucDLS } from '@/lib/actions/bao-cao';
import { toast } from 'sonner';

interface AdminReportActionsNhanLucDLSProps {
    reportId: string;
    trangThaiDuyet: string;
    isAdmin: boolean;
}

export default function AdminReportActionsNhanLucDLS({
    reportId,
    trangThaiDuyet,
    isAdmin,
}: AdminReportActionsNhanLucDLSProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    // Only show for admin users
    if (!isAdmin) return null;

    const isApprovalPending = trangThaiDuyet === 'PENDING';

    const handleApprove = () => {
        startTransition(async () => {
            const result = await approveBaoCaoNhanLucDLS(reportId);
            if (result.success) {
                toast.success(result.message);
                setShowApproveDialog(false);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const handleReject = () => {
        if (!rejectReason.trim()) {
            toast.error('Vui lòng nhập lý do từ chối');
            return;
        }

        startTransition(async () => {
            const result = await rejectBaoCaoNhanLucDLS(reportId, rejectReason);
            if (result.success) {
                toast.success(result.message);
                setShowRejectDialog(false);
                setRejectReason('');
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const handleDelete = () => {
        startTransition(async () => {
            const result = await adminDeleteBaoCaoNhanLucDLS(reportId);
            if (result.success) {
                toast.success(result.message);
                setShowDeleteDialog(false);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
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

            {/* Approve Button - Only for PENDING */}
            {isApprovalPending && (
                <Button
                    size="sm"
                    variant="default"
                    onClick={() => setShowApproveDialog(true)}
                    disabled={isPending}
                    className="bg-green600 hover:bg-green-700"
                >
                    <Check className="h-4 w-4 mr-1" />
                    Đồng ý
                </Button>
            )}

            {/* Reject Button - Only for PENDING */}
            {isApprovalPending && (
                <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setShowRejectDialog(true)}
                    disabled={isPending}
                >
                    <X className="h-4 w-4 mr-1" />
                    Từ chối
                </Button>
            )}

            {/* Delete Button - Always available for admin */}
            <Button
                size="sm"
                variant="outline"
                onClick={() => setShowDeleteDialog(true)}
                disabled={isPending}
                className="border-red-500 text-red-600 hover:bg-red-50"
            >
                <Trash2 className="h-4 w-4 mr-1" />
                Xóa
            </Button>

            {/* Approve Dialog */}
            <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận duyệt báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn duyệt báo cáo này?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleApprove} disabled={isPending}>
                            {isPending ? 'Đang xử lý...' : 'Duyệt báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Reject Dialog */}
            <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Từ chối báo cáo</DialogTitle>
                        <DialogDescription>
                            Vui lòng nhập lý do từ chối báo cáo này.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="reject-reason">Lý do từ chối *</Label>
                            <Textarea
                                id="reject-reason"
                                placeholder="Nhập lý do từ chối..."
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                rows={4}
                                className="resize-none"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowRejectDialog(false);
                                setRejectReason('');
                            }}
                            disabled={isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleReject}
                            disabled={isPending}
                        >
                            {isPending ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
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
