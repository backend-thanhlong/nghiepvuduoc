'use client';

import { useState, useTransition } from 'react';
import { Check, Eye, Loader2, Trash2, X } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from 'next/navigation';
import {
    adminDeleteBaoCaoChatLuongThuocNguyenLieu,
    approveBaoCaoChatLuongThuocNguyenLieu,
    getBaoCaoChatLuongThuocNguyenLieuById,
    rejectBaoCaoChatLuongThuocNguyenLieu,
} from '@/lib/actions/bao-cao';
import { toast } from 'sonner';
import ChatLuongThuocNguyenLieuReportViewDialog, {
    type ChatLuongThuocNguyenLieuReport,
} from './ChatLuongThuocNguyenLieuReportViewDialog';

type AdminReportActionsChatLuongThuocNguyenLieuProps = {
    reportId: string;
    trangThaiDuyet: string;
    isAdmin: boolean;
};

export default function AdminReportActionsChatLuongThuocNguyenLieu({
    reportId,
    trangThaiDuyet,
    isAdmin,
}: AdminReportActionsChatLuongThuocNguyenLieuProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [isViewLoading, setIsViewLoading] = useState(false);
    const [showViewDialog, setShowViewDialog] = useState(false);
    const [reportData, setReportData] = useState<ChatLuongThuocNguyenLieuReport | null>(null);
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [rejectReason, setRejectReason] = useState('');

    if (!isAdmin) return null;

    const isApprovalPending = trangThaiDuyet === 'PENDING';

    const handleView = async () => {
        setShowViewDialog(true);
        setIsViewLoading(true);

        try {
            const result = await getBaoCaoChatLuongThuocNguyenLieuById(reportId);
            if (result.success && result.data) {
                setReportData(result.data);
            } else {
                toast.error(result.message || 'Không thể tải báo cáo');
                setShowViewDialog(false);
            }
        } catch (error) {
            console.error('Error loading medicine quality report:', error);
            toast.error('Có lỗi xảy ra khi tải báo cáo');
            setShowViewDialog(false);
        } finally {
            setIsViewLoading(false);
        }
    };

    const handleApprove = () => {
        startTransition(async () => {
            const result = await approveBaoCaoChatLuongThuocNguyenLieu(reportId);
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
            const result = await rejectBaoCaoChatLuongThuocNguyenLieu(reportId, rejectReason);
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
            const result = await adminDeleteBaoCaoChatLuongThuocNguyenLieu(reportId);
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
        <div className="flex items-center gap-2 flex-wrap">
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

            {isApprovalPending && (
                <Button
                    size="sm"
                    variant="default"
                    onClick={() => setShowApproveDialog(true)}
                    disabled={isPending}
                    className="bg-green-600 hover:bg-green-700"
                >
                    <Check className="h-4 w-4 mr-1" />
                    Đồng ý
                </Button>
            )}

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

            <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận duyệt báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>Bạn có chắc chắn muốn duyệt báo cáo này?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleApprove} disabled={isPending}>
                            {isPending ? 'Đang xử lý...' : 'Duyệt báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Từ chối báo cáo</DialogTitle>
                        <DialogDescription>Vui lòng nhập lý do từ chối báo cáo này.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="reject-reason-chat-luong">Lý do từ chối *</Label>
                            <Textarea
                                id="reject-reason-chat-luong"
                                placeholder="Nhập lý do từ chối..."
                                value={rejectReason}
                                onChange={(event) => setRejectReason(event.target.value)}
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
                        <Button variant="destructive" onClick={handleReject} disabled={isPending}>
                            {isPending ? 'Đang xử lý...' : 'Xác nhận từ chối'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa báo cáo</AlertDialogTitle>
                        <AlertDialogDescription>Bạn có chắc chắn muốn xóa báo cáo này? Hành động này không thể hoàn tác.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} disabled={isPending} className="bg-red-600 hover:bg-red-700">
                            {isPending ? 'Đang xử lý...' : 'Xóa báo cáo'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <ChatLuongThuocNguyenLieuReportViewDialog
                open={showViewDialog}
                onOpenChange={setShowViewDialog}
                report={reportData}
                isLoading={isViewLoading}
            />
        </div>
    );
}
