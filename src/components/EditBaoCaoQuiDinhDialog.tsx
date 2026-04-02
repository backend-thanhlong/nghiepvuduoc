'use client';

import { useState } from 'react';
import { updateBaoCaoQuiDinh } from '@/lib/actions/bao-cao-quy-dinh';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';

const reportTypes = [
    { value: 'KSDB_KINH_DOANH', label: 'Thuốc KSDB - Cơ sở kinh doanh dược' },
    { value: 'KSDB_KHAM_BENH', label: 'Thuốc KSDB - Cơ sở khám, chữa bệnh' },
    { value: 'TT25', label: 'Báo cáo TT25' },
];

interface BaoCaoQuiDinh {
    id: string;
    loaiBaoCao: string;
    tieuDe: string;
    noiDung: string;
    linkBaoCao: string;
}

export default function EditBaoCaoQuiDinhDialog({ baoCao }: { baoCao: BaoCaoQuiDinh }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const data = {
            loaiBaoCao: formData.get('loaiBaoCao') as string,
            tieuDe: formData.get('tieuDe') as string,
            noiDung: formData.get('noiDung') as string,
            linkBaoCao: formData.get('linkBaoCao') as string,
        };

        const result = await updateBaoCaoQuiDinh(baoCao.id, data);

        if (result.success) {
            setOpen(false);
            router.refresh();
        } else {
            setError(result.error || 'Có lỗi xảy ra');
        }

        setIsSubmitting(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Pencil className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Chỉnh sửa báo cáo quy định</DialogTitle>
                    <DialogDescription>
                        Cập nhật thông tin báo cáo quy định
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <div className="rounded-md bg-red-50 p-4 text-sm text-red-800">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="edit-loaiBaoCao" className="mb-1 block text-sm font-medium text-gray-700">
                            Loại báo cáo <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="edit-loaiBaoCao"
                            name="loaiBaoCao"
                            required
                            defaultValue={baoCao.loaiBaoCao}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                            {reportTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="edit-tieuDe" className="mb-1 block text-sm font-medium text-gray-700">
                            Tiêu đề <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="edit-tieuDe"
                            name="tieuDe"
                            required
                            defaultValue={baoCao.tieuDe}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="edit-noiDung" className="mb-1 block text-sm font-medium text-gray-700">
                            Nội dung quy định <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="edit-noiDung"
                            name="noiDung"
                            required
                            rows={6}
                            defaultValue={baoCao.noiDung}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="edit-linkBaoCao" className="mb-1 block text-sm font-medium text-gray-700">
                            Link báo cáo (Google Form) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="url"
                            id="edit-linkBaoCao"
                            name="linkBaoCao"
                            required
                            defaultValue={baoCao.linkBaoCao}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isSubmitting}
                        >
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
