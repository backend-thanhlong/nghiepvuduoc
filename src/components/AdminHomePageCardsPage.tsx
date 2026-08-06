'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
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
} from '@/components/ui/dialog';
import {
    createHomePageCard,
    deleteHomePageCard,
    getHomePageCardsForAdmin,
    moveHomePageCardDown,
    moveHomePageCardUp,
    updateHomePageCard,
} from '@/lib/actions/trang-chu';
import { ClientDate } from '@/components/ClientDate';

type HomePageCardEntry = {
    id: string;
    tieuDe: string;
    moTa: string;
    nhanNhom: string;
    link: string;
    thuTuHienThi: number;
    createdAt: string | Date;
    updatedAt: string | Date;
};

const emptyForm = {
    tieuDe: '',
    moTa: '',
    nhanNhom: '',
    link: '',
};

function isExternalLink(link: string) {
    return /^https?:\/\//i.test(link);
}

export default function AdminHomePageCardsPage() {
    const router = useRouter();
    const [cards, setCards] = useState<HomePageCardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCard, setEditingCard] = useState<HomePageCardEntry | null>(null);
    const [formData, setFormData] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [processingCardId, setProcessingCardId] = useState<string | null>(null);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        loadCards();
    }, []);

    async function loadCards() {
        setLoading(true);
        setLoadError('');

        const result = await getHomePageCardsForAdmin();
        if (result.success && result.data) {
            setCards(result.data);
        } else {
            setCards([]);
            setLoadError(result.error || 'Không thể tải danh sách thẻ trang chủ');
        }

        setLoading(false);
    }

    function handleCreate() {
        setEditingCard(null);
        setFormData(emptyForm);
        setDialogOpen(true);
    }

    function handleEdit(card: HomePageCardEntry) {
        setEditingCard(card);
        setFormData({
            tieuDe: card.tieuDe,
            moTa: card.moTa,
            nhanNhom: card.nhanNhom,
            link: card.link,
        });
        setDialogOpen(true);
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitting(true);

        const result = editingCard
            ? await updateHomePageCard({
                id: editingCard.id,
                ...formData,
            })
            : await createHomePageCard(formData);

        if (result.success) {
            setDialogOpen(false);
            setEditingCard(null);
            setFormData(emptyForm);
            await loadCards();
            router.refresh();
        } else {
            alert(result.error);
        }

        setSubmitting(false);
    }

    async function handleDelete(id: string) {
        if (!confirm('Bạn có chắc chắn muốn xóa thẻ này?')) {
            return;
        }

        setProcessingCardId(id);
        const result = await deleteHomePageCard(id);

        if (result.success) {
            await loadCards();
            router.refresh();
        } else {
            alert(result.error);
        }

        setProcessingCardId(null);
    }

    async function handleMove(id: string, direction: 'up' | 'down') {
        setProcessingCardId(id);

        const result = direction === 'up'
            ? await moveHomePageCardUp(id)
            : await moveHomePageCardDown(id);

        if (result.success) {
            await loadCards();
            router.refresh();
        } else {
            alert(result.error);
        }

        setProcessingCardId(null);
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-lg bg-white p-6 shadow-md">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Quản trị Trang chủ</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Quản lý các thẻ hiển thị trong mục Các báo cáo nhanh trên trang chủ.
                        </p>
                    </div>
                    <Button onClick={handleCreate}>
                        <Plus className="mr-2 h-4 w-4" />
                        Thêm mới
                    </Button>
                </div>

                {loading ? (
                    <div className="py-12 text-center">Đang tải...</div>
                ) : loadError ? (
                    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {loadError}
                    </div>
                ) : cards.length === 0 ? (
                    <div className="py-12 text-center text-gray-500">Chưa có thẻ nào</div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-20">Thứ tự</TableHead>
                                <TableHead>Tiêu đề</TableHead>
                                <TableHead className="w-40">Nhãn nhóm</TableHead>
                                <TableHead>Link</TableHead>
                                <TableHead className="w-40">Ngày cập nhật</TableHead>
                                <TableHead className="w-52 text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cards.map((card, index) => {
                                const isProcessing = processingCardId === card.id;

                                return (
                                    <TableRow key={card.id}>
                                        <TableCell className="font-medium">{card.thuTuHienThi}</TableCell>
                                        <TableCell>
                                            <div className="font-medium text-gray-900">{card.tieuDe}</div>
                                            <p className="mt-1 max-w-md text-sm leading-6 text-gray-500">
                                                {card.moTa}
                                            </p>
                                        </TableCell>
                                        <TableCell>{card.nhanNhom}</TableCell>
                                        <TableCell className="max-w-xs">
                                            <a
                                                href={card.link}
                                                target={isExternalLink(card.link) ? '_blank' : undefined}
                                                rel={isExternalLink(card.link) ? 'noopener noreferrer' : undefined}
                                                className="inline-flex items-center gap-1 break-all text-blue-600 hover:underline"
                                            >
                                                <span>{card.link}</span>
                                                {isExternalLink(card.link) && <ExternalLink className="h-3.5 w-3.5" />}
                                            </a>
                                        </TableCell>
                                        <TableCell>
                                            <ClientDate date={card.updatedAt} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    disabled={index === 0 || isProcessing}
                                                    onClick={() => handleMove(card.id, 'up')}
                                                    title="Di chuyển lên"
                                                >
                                                    <ArrowUp className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    disabled={index === cards.length - 1 || isProcessing}
                                                    onClick={() => handleMove(card.id, 'down')}
                                                    title="Di chuyển xuống"
                                                >
                                                    <ArrowDown className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    disabled={isProcessing}
                                                    onClick={() => handleEdit(card)}
                                                    title="Chỉnh sửa"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    disabled={isProcessing}
                                                    onClick={() => handleDelete(card.id)}
                                                    title="Xóa"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                )}
            </div>

            <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                    setDialogOpen(open);
                    if (!open) {
                        setEditingCard(null);
                        setFormData(emptyForm);
                    }
                }}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingCard ? 'Chỉnh sửa thẻ trang chủ' : 'Thêm thẻ trang chủ'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Tiêu đề <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={formData.tieuDe}
                                onChange={(event) =>
                                    setFormData((prev) => ({ ...prev, tieuDe: event.target.value }))
                                }
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Mô tả <span className="text-red-500">*</span>
                            </label>
                            <Textarea
                                value={formData.moTa}
                                onChange={(event) =>
                                    setFormData((prev) => ({ ...prev, moTa: event.target.value }))
                                }
                                rows={5}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Nhãn nhóm <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={formData.nhanNhom}
                                onChange={(event) =>
                                    setFormData((prev) => ({ ...prev, nhanNhom: event.target.value }))
                                }
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Link <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={formData.link}
                                onChange={(event) =>
                                    setFormData((prev) => ({ ...prev, link: event.target.value }))
                                }
                                placeholder="/bao-cao/tt25/dashboard hoặc https://..."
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
