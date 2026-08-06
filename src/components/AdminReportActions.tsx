'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Check, X, Trash2, Loader2, Eye } from 'lucide-react';
import { approveReport, rejectReport, adminDeleteReport, getBaoCaoById } from '@/lib/actions/bao-cao-co-so-kcb';
import { useRouter } from 'next/navigation';
import ViewMedicineDataDialog from '@/components/ViewMedicineDataDialog';

type AdminActionsProps = {
    reportId: string;
    trangThaiDuyet: string;
    isAdmin: boolean;
};

export default function AdminReportActions({ reportId, trangThaiDuyet, isAdmin }: AdminActionsProps) {
    const router = useRouter();
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // View medicine data state
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [medicineData, setMedicineData] = useState<any[] | null>(null);
    const [isLoadingData, setIsLoadingData] = useState(false);

    if (!isAdmin) {
        return null;
    }

    const handleApprove = async () => {
        if (confirm('Bạn có chắc chắn muốn duyệt báo cáo này?')) {
            setIsLoading(true);
            const result = await approveReport(reportId);
            setIsLoading(false);

            if (result.success) {
                alert(result.message);
                router.refresh();
            } else {
                alert(result.message || 'Lỗi khi duyệt báo cáo');
            }
        }
    };

    const handleRejectSubmit = async () => {
        if (!rejectReason.trim()) {
            alert('Vui lòng nhập lý do từ chối');
            return;
        }

        setIsLoading(true);
        const result = await rejectReport(reportId, rejectReason);
        setIsLoading(false);

        if (result.success) {
            alert(result.message);
            setIsRejectDialogOpen(false);
            setRejectReason('');
            router.refresh();
        } else {
            alert(result.message || 'Lỗi khi từ chối báo cáo');
        }
    };

    const handleDelete = async () => {
        setIsLoading(true);
        const result = await adminDeleteReport(reportId);
        setIsLoading(false);

        if (result.success) {
            alert(result.message);
            setIsDeleteDialogOpen(false);
            router.refresh();
        } else {
            alert(result.message || 'Lỗi khi xóa báo cáo');
        }
    };

    const handleViewMedicineData = async () => {
        setIsViewDialogOpen(true);
        setIsLoadingData(true);

        try {
            const result = await getBaoCaoById(reportId);
            if (result.success && result.data) {
                // @ts-ignore - thuocTonKho exists in the data
                setMedicineData(result.data.thuocTonKho || []);
            } else {
                alert('Không thể tải dữ liệu thuốc');
                setIsViewDialogOpen(false);
            }
        } catch (error) {
            console.error('Error fetching medicine data:', error);
            alert('Có lỗi xảy ra khi tải dữ liệu');
            setIsViewDialogOpen(false);
        } finally {
            setIsLoadingData(false);
        }
    };

    return (
        <div className="flex gap-2">
            {/* Approve Button - Only for PENDING reports */}
            {trangThaiDuyet === 'PENDING' && (
                <Button
                    onClick={handleApprove}
                    disabled={isLoading}
                    size="icon-sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                    aria-label="Duyệt báo cáo"
                    title="Duyệt báo cáo"
                >
                    {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Check className="h-4 w-4" />
                    )}
                </Button>
            )}

            {/* Reject Button - Only for PENDING reports */}
            {trangThaiDuyet === 'PENDING' && (
                <>
                    <Button
                        onClick={() => setIsRejectDialogOpen(true)}
                        disabled={isLoading}
                        size="icon-sm"
                        variant="destructive"
                        aria-label="Từ chối báo cáo"
                        title="Từ chối báo cáo"
                    >
                        <X className="h-4 w-4" />
                    </Button>

                    {/* Reject Dialog */}
                    <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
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
                                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRejectReason(e.target.value)}
                                        rows={4}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setIsRejectDialogOpen(false);
                                        setRejectReason('');
                                    }}
                                    disabled={isLoading}
                                >
                                    Hủy
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={handleRejectSubmit}
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Đang xử lý...
                                        </>
                                    ) : (
                                        'Xác nhận từ chối'
                                    )}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </>
            )}

            {/* View Medicine Data Button - Always visible for admin */}
            <Button
                onClick={handleViewMedicineData}
                disabled={isLoading}
                size="icon-sm"
                variant="outline"
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                aria-label="Xem dữ liệu thuốc"
                title="Xem dữ liệu thuốc"
            >
                <Eye className="h-4 w-4" />
            </Button>

            {/* Delete Button - Always visible for admin */}
            <Button
                onClick={() => setIsDeleteDialogOpen(true)}
                disabled={isLoading}
                size="icon-sm"
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                aria-label="Xóa báo cáo"
                title="Xóa báo cáo"
            >
                <Trash2 className="h-4 w-4" />
            </Button>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa báo cáo</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc chắn muốn xóa báo cáo này? Hành động này không thể hoàn tác.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                            disabled={isLoading}
                        >
                            Hủy
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Đang xóa...
                                </>
                            ) : (
                                'Xác nhận xóa'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Medicine Data Dialog */}
            <ViewMedicineDataDialog
                open={isViewDialogOpen}
                onOpenChange={setIsViewDialogOpen}
                medicineData={medicineData}
                isLoading={isLoadingData}
            />
        </div>
    );
}
