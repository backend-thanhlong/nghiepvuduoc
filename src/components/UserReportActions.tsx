'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Edit, Loader2, Download, Eye, FileText } from 'lucide-react';
import { deleteBaoCao, getBaoCaoById } from '@/lib/actions/bao-cao-co-so-kcb';
import { exportMedicalReportToExcel } from '@/lib/actions/export-excel-medical';
import { exportMedicalReportToWord } from '@/lib/actions/export-word-medical';
import { useRouter } from 'next/navigation';
import MedicalReportViewDialog, { type MedicalReport } from '@/components/MedicalReportViewDialog';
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
    trangThai?: string;
    onEdit?: () => void;
}

export default function UserReportActions({ reportId, trangThai, onEdit }: UserReportActionsProps) {
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [exportingWord, setExportingWord] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [reportData, setReportData] = useState<MedicalReport | null>(null);
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const isDraft = trangThai !== undefined ? trangThai === 'DRAFT' : true;

    const downloadBase64File = (data: string, fileName: string, mimeType: string) => {
        const binaryString = window.atob(data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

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

    const handleViewReport = async () => {
        try {
            setViewOpen(true);
            setViewLoading(true);
            const result = await getBaoCaoById(reportId);

            if (!result.success || !result.data) {
                alert(result.message || 'Không thể tải báo cáo');
                setViewOpen(false);
                return;
            }

            setReportData(result.data);
        } catch (error) {
            console.error('Error loading report:', error);
            alert('Có lỗi xảy ra khi tải báo cáo');
            setViewOpen(false);
        } finally {
            setViewLoading(false);
        }
    };

    const handleExportExcel = async () => {
        try {
            setExporting(true);
            const result = await exportMedicalReportToExcel(reportId);

            if (!result.success) {
                alert(result.message || 'Lỗi khi xuất file Excel');
                return;
            }

            downloadBase64File(
                result.data,
                result.fileName || 'Bao_cao.xlsx',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Có lỗi xảy ra khi xuất file Excel');
        } finally {
            setExporting(false);
        }
    };

    const handleExportWord = async () => {
        try {
            setExportingWord(true);
            const result = await exportMedicalReportToWord(reportId);

            if (!result.success) {
                alert(result.message || 'Lỗi khi xuất file Word');
                return;
            }

            downloadBase64File(
                result.data,
                result.fileName || 'Bao_cao.docx',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            );
        } catch (error) {
            console.error('Error exporting Word report:', error);
            alert('Có lỗi xảy ra khi xuất file Word');
        } finally {
            setExportingWord(false);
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
            <Button
                variant="outline"
                size="icon-sm"
                onClick={handleViewReport}
                disabled={viewLoading}
                className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                aria-label="Xem báo cáo"
                title="Xem báo cáo"
            >
                {viewLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Eye className="h-4 w-4" />
                )}
            </Button>

            <Button
                variant="outline"
                size="icon-sm"
                onClick={handleExportExcel}
                disabled={exporting}
                className="border-green-300 text-green-700 hover:bg-green-50 hover:text-green-800"
                aria-label="Xuất Excel"
                title="Xuất Excel"
            >
                {exporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Download className="h-4 w-4" />
                )}
            </Button>

            {isDraft && (
                <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={handleExportWord}
                    disabled={exportingWord}
                    className="border-sky-300 text-sky-700 hover:bg-sky-50 hover:text-sky-800"
                    aria-label="Xuất Word"
                    title="Xuất Word"
                >
                    {exportingWord ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <FileText className="h-4 w-4" />
                    )}
                </Button>
            )}

            {/* Edit Button */}
            {isDraft && (
                <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={handleEdit}
                    className="border-blue-300 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                    aria-label="Sửa báo cáo"
                    title="Sửa báo cáo"
                >
                    <Edit className="h-4 w-4" />
                </Button>
            )}

            {/* Delete Button */}
            {isDraft && (
                <AlertDialog open={open} onOpenChange={setOpen}>
                    <AlertDialogTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon-sm"
                            className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
                            aria-label="Xóa báo cáo"
                            title="Xóa báo cáo"
                        >
                            <Trash2 className="h-4 w-4" />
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
            )}

            <MedicalReportViewDialog
                open={viewOpen}
                onOpenChange={setViewOpen}
                report={reportData}
                isLoading={viewLoading}
            />
        </div>
    );
}
