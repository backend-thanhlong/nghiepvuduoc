'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Pencil, Trash2, Plus } from 'lucide-react';
import {
    getChucNangNhiemVu,
    createOrUpdateChucNangNhiemVu,
    deleteChucNangNhiemVu,
} from '@/lib/actions/chuc-nang-nhiem-vu';
import { ClientDate } from '@/components/ClientDate';

interface Entry {
    id: string;
    tieuDe: string;
    noiDung: string;
    createdAt: Date;
    updatedAt: Date;
}

export default function AdminChucNangNhiemVuPage() {
    const router = useRouter();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
    const [formData, setFormData] = useState({ tieuDe: '', noiDung: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadEntries();
    }, []);

    const loadEntries = async () => {
        setLoading(true);
        const result = await getChucNangNhiemVu();
        if (result.success && result.data) {
            setEntries(result.data);
        }
        setLoading(false);
    };

    const handleEdit = (entry: Entry) => {
        setEditingEntry(entry);
        setFormData({ tieuDe: entry.tieuDe, noiDung: entry.noiDung });
        setDialogOpen(true);
    };

    const handleCreate = () => {
        setEditingEntry(null);
        setFormData({ tieuDe: '', noiDung: '' });
        setDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const result = await createOrUpdateChucNangNhiemVu({
            id: editingEntry?.id,
            tieuDe: formData.tieuDe,
            noiDung: formData.noiDung,
        });

        if (result.success) {
            setDialogOpen(false);
            loadEntries();
            router.refresh();
        } else {
            alert(result.error);
        }

        setSubmitting(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bạn có chắc chắn muốn xóa nội dung này?')) return;

        const result = await deleteChucNangNhiemVu(id);
        if (result.success) {
            loadEntries();
            router.refresh();
        } else {
            alert(result.error);
        }
    };

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow-md rounded-lg p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Quản lý Chức năng, nhiệm vụ
                    </h1>
                    <Button onClick={handleCreate}>
                        <Plus className="mr-2 h-4 w-4" />
                        Thêm mới
                    </Button>
                </div>

                {loading ? (
                    <div className="text-center py-12">Đang tải...</div>
                ) : entries.length === 0 ? (
                    <div className="text-center text-gray-500 py-12">
                        Chưa có nội dung nào
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead>Ngày cập nhật</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {entries.map((entry) => (
                                <TableRow key={entry.id}>
                                    <TableCell className="font-medium">{entry.tieuDe}</TableCell>
                                    <TableCell>
                                        <ClientDate date={entry.updatedAt} />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => handleEdit(entry)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => handleDelete(entry.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingEntry ? 'Chỉnh sửa' : 'Thêm mới'} Chức năng, nhiệm vụ
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Tiêu đề <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={formData.tieuDe}
                                onChange={(e) =>
                                    setFormData({ ...formData, tieuDe: e.target.value })
                                }
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Nội dung <span className="text-red-500">*</span>
                            </label>
                            <Textarea
                                value={formData.noiDung}
                                onChange={(e) =>
                                    setFormData({ ...formData, noiDung: e.target.value })
                                }
                                rows={15}
                                required
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Hủy
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Đang lưu...' : 'Lưu'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
