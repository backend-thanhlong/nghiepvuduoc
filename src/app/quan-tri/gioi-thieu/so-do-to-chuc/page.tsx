'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
} from '@/components/ui/dialog';
import { Trash2, Upload } from 'lucide-react';
import {
    getSoDoToChuc,
    uploadSoDoToChuc,
    deleteSoDoToChuc,
} from '@/lib/actions/so-do-to-chuc';
import { ClientDate } from '@/components/ClientDate';

interface Entry {
    id: string;
    tieuDe: string;
    imageUrl: string;
    fileName: string;
    createdAt: Date;
    updatedAt: Date;
}

export default function AdminSoDoToChucPage() {
    const router = useRouter();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [formData, setFormData] = useState({ tieuDe: '' });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        loadEntries();
    }, []);

    const loadEntries = async () => {
        setLoading(true);
        const result = await getSoDoToChuc();
        if (result.success && result.data) {
            setEntries(result.data);
        }
        setLoading(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreate = () => {
        setFormData({ tieuDe: '' });
        setSelectedFile(null);
        setPreview(null);
        setDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) {
            alert('Vui lòng chọn hình ảnh');
            return;
        }

        setSubmitting(true);

        const formDataToSend = new FormData();
        formDataToSend.append('tieuDe', formData.tieuDe);
        formDataToSend.append('file', selectedFile);

        const result = await uploadSoDoToChuc(formDataToSend);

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
        if (!confirm('Bạn có chắc chắn muốn xóa hình ảnh này?')) return;

        const result = await deleteSoDoToChuc(id);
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
                        Quản lý Sơ đồ tổ chức
                    </h1>
                    <Button onClick={handleCreate}>
                        <Upload className="mr-2 h-4 w-4" />
                        Tải lên hình ảnh
                    </Button>
                </div>

                {loading ? (
                    <div className="text-center py-12">Đang tải...</div>
                ) : entries.length === 0 ? (
                    <div className="text-center text-gray-500 py-12">
                        Chưa có hình ảnh nào
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead>Hình ảnh</TableHead>
                                <TableHead>Ngày cập nhật</TableHead>
                                <TableHead className="text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {entries.map((entry) => (
                                <TableRow key={entry.id}>
                                    <TableCell className="font-medium">{entry.tieuDe}</TableCell>
                                    <TableCell>
                                        <img
                                            src={entry.imageUrl}
                                            alt={entry.tieuDe}
                                            className="h-20 w-auto object-contain"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <ClientDate date={entry.updatedAt} />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => handleDelete(entry.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Tải lên Sơ đồ tổ chức</DialogTitle>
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
                                Hình ảnh <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="file"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                onChange={handleFileChange}
                                required
                            />
                            <p className="text-sm text-gray-500 mt-1">
                                Chỉ hỗ trợ file PNG, JPG, JPEG, WebP
                            </p>
                        </div>
                        {preview && (
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Xem trước
                                </label>
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="max-w-full h-auto rounded-lg border"
                                />
                            </div>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Hủy
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Đang tải lên...' : 'Tải lên'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
