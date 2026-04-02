'use client';

import { useState, useActionState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, ExternalLink, Pencil, Trash2 } from 'lucide-react';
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
import {
    createCongBoGSP,
    updateCongBoGSP,
    deleteCongBoGSP,
    downloadCongBoGSP,
} from '@/lib/actions/cong-bo-gsp';

interface CongBoGSPRecord {
    id: string;
    tenCoSo: string;
    diaChi: string | null;
    thoiDiemThongBao: Date | null;
    phamViHoatDong: string | null;
    tepDinhKem: string | null;
    tenTepDinhKem: string | null;
    ghiChu: string | null;
}

// ---------------------------------------------------------------------------
// Helper: format date for <input type="date">
// ---------------------------------------------------------------------------
function formatDateForInput(date: Date | null) {
    if (!date) return '';
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

// Helper: format date for display
function formatDate(date: Date | null) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

// ---------------------------------------------------------------------------
// GSP Form (create / update)
// ---------------------------------------------------------------------------
function GSPForm({
    record,
    onSuccess,
}: {
    record?: CongBoGSPRecord;
    onSuccess?: () => void;
}) {
    const isEdit = !!record;

    const [state, formAction, isPending] = useActionState(
        async (_prev: any, formData: FormData) => {
            if (isEdit) {
                return await updateCongBoGSP(record.id, formData);
            } else {
                return await createCongBoGSP(_prev, formData);
            }
        },
        { message: '', success: false }
    );

    useEffect(() => {
        if ((state as any)?.success && onSuccess) {
            onSuccess();
        }
    }, [state, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            {/* Tên cơ sở */}
            <div>
                <Label htmlFor="tenCoSo">
                    Tên cơ sở <span className="text-red-500">*</span>
                </Label>
                <Input
                    id="tenCoSo"
                    name="tenCoSo"
                    defaultValue={record?.tenCoSo || ''}
                    required
                    placeholder="Nhập tên cơ sở"
                />
            </div>

            {/* Địa chỉ */}
            <div>
                <Label htmlFor="diaChi">Địa chỉ</Label>
                <Input
                    id="diaChi"
                    name="diaChi"
                    defaultValue={record?.diaChi || ''}
                    placeholder="Nhập địa chỉ"
                />
            </div>

            {/* Thời điểm thông báo */}
            <div>
                <Label htmlFor="thoiDiemThongBao">Thời điểm thông báo đáp ứng GSP</Label>
                <Input
                    id="thoiDiemThongBao"
                    name="thoiDiemThongBao"
                    type="date"
                    defaultValue={formatDateForInput(record?.thoiDiemThongBao ?? null)}
                />
            </div>

            {/* Phạm vi hoạt động */}
            <div>
                <Label htmlFor="phamViHoatDong">
                    Phạm vi hoạt động bảo quản của cơ sở thông báo đáp ứng GSP
                </Label>
                <Textarea
                    id="phamViHoatDong"
                    name="phamViHoatDong"
                    defaultValue={record?.phamViHoatDong || ''}
                    placeholder="Nhập phạm vi hoạt động bảo quản"
                    rows={3}
                />
            </div>

            {/* Văn bản công bố (file) */}
            <div>
                <Label htmlFor="file">
                    Thông báo đáp ứng/Báo cáo thay đổi{isEdit && ' (Chọn file mới để thay thế)'}
                </Label>
                {record?.tenTepDinhKem && (
                    <p className="text-sm text-gray-600 mb-1">File hiện tại: {record.tenTepDinhKem}</p>
                )}
                <Input
                    id="file"
                    name="file"
                    type="file"
                    accept=".pdf,.doc,.docx"
                />
                <p className="text-xs text-gray-500 mt-1">Chấp nhận: PDF, DOC, DOCX. Tối đa 50MB.</p>
            </div>

            {/* Ghi chú */}
            <div>
                <Label htmlFor="ghiChu">Ghi chú</Label>
                <Textarea
                    id="ghiChu"
                    name="ghiChu"
                    defaultValue={record?.ghiChu || ''}
                    placeholder="Nhập ghi chú (nếu có)"
                    rows={2}
                />
            </div>

            {/* Status */}
            {(state as any)?.message && (
                <div
                    className={`p-3 rounded-md text-sm ${(state as any).success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                        }`}
                >
                    {(state as any).message}
                </div>
            )}

            <div className="flex justify-end">
                <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700">
                    {isPending ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm mới'}
                </Button>
            </div>
        </form>
    );
}

// ---------------------------------------------------------------------------
// Main client component
// ---------------------------------------------------------------------------
export default function DanhSachGSPClient({
    records,
    session,
}: {
    records: CongBoGSPRecord[];
    session: any;
}) {
    const isAdmin = session?.user?.role === 'ADMIN';
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editRecord, setEditRecord] = useState<CongBoGSPRecord | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const handleDownload = async (id: string) => {
        const result = await downloadCongBoGSP(id);
        if (result.success && result.url) {
            window.open(result.url, '_blank');
        } else {
            alert(result.message || 'Lỗi khi tải file');
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        const result = await deleteCongBoGSP(deleteId);
        setDeleteId(null);
        alert(result.message);
    };

    return (
        <div>
            {/* Admin: Thêm button */}
            {isAdmin && (
                <div className="mb-6">
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Plus className="h-4 w-4 mr-2" />
                                Thêm cơ sở
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Thêm cơ sở công bố GSP</DialogTitle>
                            </DialogHeader>
                            <GSPForm onSuccess={() => setIsCreateOpen(false)} />
                        </DialogContent>
                    </Dialog>
                </div>
            )}

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto bg-white rounded-lg shadow">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            {[
                                'STT',
                                'Tên cơ sở',
                                'Địa chỉ',
                                'Thời điểm thông báo đáp ứng GSP',
                                'Phạm vi hoạt động bảo quản của cơ sở thông báo đáp ứng GSP',
                                'Thông báo đáp ứng/Báo cáo thay đổi',
                                'Ghi chú',
                                ...(isAdmin ? ['Thao tác'] : []),
                            ].map((col) => (
                                <th
                                    key={col}
                                    className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider"
                                >
                                    {col}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {records.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={isAdmin ? 8 : 7}
                                    className="px-4 py-8 text-center text-gray-500"
                                >
                                    Chưa có dữ liệu
                                </td>
                            </tr>
                        ) : (
                            records.map((rec, idx) => (
                                <tr key={rec.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-gray-900 align-top">{idx + 1}</td>
                                    <td className="px-4 py-3 text-gray-900 font-medium align-top max-w-[180px]">
                                        {rec.tenCoSo}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 align-top max-w-[160px]">
                                        {rec.diaChi || '—'}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 align-top whitespace-nowrap">
                                        {formatDate(rec.thoiDiemThongBao)}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 align-top max-w-[280px]">
                                        {rec.phamViHoatDong || '—'}
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        {rec.tepDinhKem ? (
                                            <button
                                                onClick={() => handleDownload(rec.id)}
                                                title="Xem nội dung"
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline text-xs text-left"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" />
                                                <span className="underline break-all">{rec.tenTepDinhKem || 'Xem tệp'}</span>
                                            </button>
                                        ) : (
                                            <span className="text-gray-400">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 align-top max-w-[160px]">
                                        {rec.ghiChu || '—'}
                                    </td>
                                    {isAdmin && (
                                        <td className="px-4 py-3 align-top whitespace-nowrap">
                                            <div className="flex items-center gap-1">
                                                {/* Edit */}
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setEditRecord(rec)}
                                                            title="Chỉnh sửa"
                                                        >
                                                            <Pencil className="h-4 w-4 text-green-600" />
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                                        <DialogHeader>
                                                            <DialogTitle>Chỉnh sửa cơ sở công bố GSP</DialogTitle>
                                                        </DialogHeader>
                                                        <GSPForm
                                                            record={editRecord || undefined}
                                                            onSuccess={() => setEditRecord(null)}
                                                        />
                                                    </DialogContent>
                                                </Dialog>
                                                {/* Delete */}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setDeleteId(rec.id)}
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-600" />
                                                </Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
                {records.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">Chưa có dữ liệu</div>
                ) : (
                    records.map((rec, idx) => (
                        <div key={rec.id} className="bg-white rounded-lg shadow p-4 space-y-2">
                            <div className="flex items-start justify-between">
                                <span className="text-xs font-semibold text-gray-500">STT: {idx + 1}</span>
                            </div>
                            <div>
                                <span className="text-sm font-semibold text-gray-600">Tên cơ sở: </span>
                                <span className="text-sm text-gray-900">{rec.tenCoSo}</span>
                            </div>
                            {rec.diaChi && (
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Địa chỉ: </span>
                                    <span className="text-sm text-gray-700">{rec.diaChi}</span>
                                </div>
                            )}
                            <div>
                                <span className="text-sm font-semibold text-gray-600">Thời điểm thông báo: </span>
                                <span className="text-sm text-gray-700">{formatDate(rec.thoiDiemThongBao)}</span>
                            </div>
                            {rec.phamViHoatDong && (
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Phạm vi hoạt động: </span>
                                    <p className="text-sm text-gray-700">{rec.phamViHoatDong}</p>
                                </div>
                            )}
                            {rec.ghiChu && (
                                <div>
                                    <span className="text-sm font-semibold text-gray-600">Ghi chú: </span>
                                    <p className="text-sm text-gray-700">{rec.ghiChu}</p>
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2 pt-2 border-t">
                                {rec.tepDinhKem && (
                                    <button
                                        onClick={() => handleDownload(rec.id)}
                                        className="flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline text-sm text-left"
                                    >
                                        <ExternalLink className="h-4 w-4 flex-shrink-0" />
                                        <span className="underline">{rec.tenTepDinhKem || 'Xem Thông báo đáp ứng/Báo cáo'}</span>
                                    </button>
                                )}
                                {isAdmin && (
                                    <>
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditRecord(rec)}
                                                    className="flex-1"
                                                >
                                                    <Pencil className="h-4 w-4 mr-2" />
                                                    Sửa
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                                <DialogHeader>
                                                    <DialogTitle>Chỉnh sửa cơ sở công bố GSP</DialogTitle>
                                                </DialogHeader>
                                                <GSPForm
                                                    record={editRecord || undefined}
                                                    onSuccess={() => setEditRecord(null)}
                                                />
                                            </DialogContent>
                                        </Dialog>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setDeleteId(rec.id)}
                                            className="flex-1 text-red-600 hover:text-red-700"
                                        >
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Xóa
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Delete confirmation */}
            <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa bản ghi này? Hành động này không thể hoàn tác.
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
