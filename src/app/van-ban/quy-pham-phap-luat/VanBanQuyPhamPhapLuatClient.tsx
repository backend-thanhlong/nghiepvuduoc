'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Download, Eye, Pencil, Trash2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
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
import VanBanForm from '@/components/forms/VanBanForm';
import { deleteVanBanQuyPhamPhapLuat, downloadVanBanQuyPhamPhapLuat } from '@/lib/actions/van-ban-quy-pham-phap-luat';
import { formatVietnameseDate } from '@/lib/utils/date-server';

interface Document {
    id: string;
    kyHieu: string;
    trichYeu: string;
    coQuanBanHanh: string;
    ngayBanHanh: Date;
    tepDinhKem: string | null;
    tenTepDinhKem: string | null;
}

export default function VanBanQuyPhamPhapLuatClient({
    documents,
    session,
}: {
    documents: Document[];
    session: any;
}) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editDocument, setEditDocument] = useState<Document | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const isAdmin = session?.user?.role === 'ADMIN';

    const handleDownload = async (id: string) => {
        const result = await downloadVanBanQuyPhamPhapLuat(id);
        if (result.success && result.url) {
            window.open(result.url, '_blank');
        } else {
            alert(result.message || 'Lỗi khi tải file');
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        const result = await deleteVanBanQuyPhamPhapLuat(deleteId);
        if (result.success) {
            setDeleteId(null);
        }
        alert(result.message);
    };

    return (
        <div>
            {/* Admin: Add Document Button */}
            {isAdmin && (
                <div className="mb-6">
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Plus className="h-4 w-4 mr-2" />
                                Thêm văn bản
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Thêm văn bản quy phạm pháp luật</DialogTitle>
                            </DialogHeader>
                            <VanBanForm
                                type="quy-pham-phap-luat"
                                onSuccess={() => setIsCreateOpen(false)}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            )}

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto bg-white rounded-lg shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-16">
                                STT
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Ký hiệu
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Trích yếu
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Cơ quan ban hành
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Ngày ban hành
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider w-32">
                                Thao tác
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {documents.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                    Chưa có văn bản nào
                                </td>
                            </tr>
                        ) : (
                            documents.map((doc, index) => (
                                <tr key={doc.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {index + 1}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                        {doc.kyHieu}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-700">
                                        {doc.trichYeu}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-700">
                                        {doc.coQuanBanHanh}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {formatVietnameseDate(doc.ngayBanHanh)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex items-center gap-2">
                                            {doc.tepDinhKem && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDownload(doc.id)}
                                                    title="Tải xuống"
                                                >
                                                    <Download className="h-4 w-4 text-blue-600" />
                                                </Button>
                                            )}
                                            {isAdmin && (
                                                <>
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => setEditDocument(doc)}
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Pencil className="h-4 w-4 text-green-600" />
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                                            <DialogHeader>
                                                                <DialogTitle>Chỉnh sửa văn bản</DialogTitle>
                                                            </DialogHeader>
                                                            <VanBanForm
                                                                type="quy-pham-phap-luat"
                                                                document={editDocument || undefined}
                                                                onSuccess={() => setEditDocument(null)}
                                                            />
                                                        </DialogContent>
                                                    </Dialog>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setDeleteId(doc.id)}
                                                        title="Xóa"
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {documents.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">Chưa có văn bản nào</div>
                ) : (
                    documents.map((doc, index) => (
                        <div key={doc.id} className="bg-white rounded-lg shadow p-4">
                            <div className="space-y-2">
                                <div className="flex items-start justify-between">
                                    <span className="text-xs font-semibold text-gray-500">STT: {index + 1}</span>
                                </div>
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Ký hiệu:</span>
                                    <p className="text-sm text-gray-900 font-medium">{doc.kyHieu}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Trích yếu:</span>
                                    <p className="text-sm text-gray-700">{doc.trichYeu}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Cơ quan ban hành:</span>
                                    <p className="text-sm text-gray-700">{doc.coQuanBanHanh}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Ngày ban hành:</span>
                                    <p className="text-sm text-gray-700">{formatVietnameseDate(doc.ngayBanHanh)}</p>
                                </div>
                                <div className="flex items-center gap-2 pt-2 border-t">
                                    {doc.tepDinhKem && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDownload(doc.id)}
                                            className="flex-1"
                                        >
                                            <Download className="h-4 w-4 mr-2" />
                                            Tải xuống
                                        </Button>
                                    )}
                                    {isAdmin && (
                                        <>
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setEditDocument(doc)}
                                                        className="flex-1"
                                                    >
                                                        <Pencil className="h-4 w-4 mr-2" />
                                                        Sửa
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                                    <DialogHeader>
                                                        <DialogTitle>Chỉnh sửa văn bản</DialogTitle>
                                                    </DialogHeader>
                                                    <VanBanForm
                                                        type="quy-pham-phap-luat"
                                                        document={editDocument || undefined}
                                                        onSuccess={() => setEditDocument(null)}
                                                    />
                                                </DialogContent>
                                            </Dialog>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setDeleteId(doc.id)}
                                                className="flex-1 text-red-600 hover:text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Xóa
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa văn bản</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa văn bản này? Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            Xóa
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
