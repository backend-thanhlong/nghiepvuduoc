'use client';

import { useState } from 'react';
import { createBaoCaoQuiDinh } from '@/lib/actions/bao-cao-quy-dinh';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function CreateBaoCaoQuiDinhForm() {
    const router = useRouter();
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

        const result = await createBaoCaoQuiDinh(data);

        if (result.success) {
            router.refresh();
            (e.target as HTMLFormElement).reset();
        } else {
            setError(result.error || 'Có lỗi xảy ra');
        }

        setIsSubmitting(false);
    };

    return (
        <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-semibold">Tạo mới báo cáo quy định</h2>

            {error && (
                <div className="mb-4 rounded-md bg-red-50 p-4 text-red-800">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Loại báo cáo
                    </label>
                    <input
                        type="hidden"
                        name="loaiBaoCao"
                        value="KSDB_KINH_DOANH"
                    />
                    <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-gray-700">
                        Thuốc KSDB - Cơ sở kinh doanh dược
                    </div>
                </div>

                <div>
                    <label htmlFor="tieuDe" className="mb-1 block text-sm font-medium text-gray-700">
                        Tiêu đề <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        id="tieuDe"
                        name="tieuDe"
                        required
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Nhập tiêu đề quy định"
                    />
                </div>

                <div>
                    <label htmlFor="noiDung" className="mb-1 block text-sm font-medium text-gray-700">
                        Nội dung quy định <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        id="noiDung"
                        name="noiDung"
                        required
                        rows={6}
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Nhập nội dung quy định..."
                    />
                </div>

                <div>
                    <label htmlFor="linkBaoCao" className="mb-1 block text-sm font-medium text-gray-700">
                        Link báo cáo (Google Form) <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="url"
                        id="linkBaoCao"
                        name="linkBaoCao"
                        required
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="https://forms.gle/..."
                    />
                </div>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full"
                >
                    {isSubmitting ? 'Đang tạo...' : 'Tạo báo cáo quy định'}
                </Button>
            </form>
        </div>
    );
}
