'use client';

import { useState, useEffect, useActionState } from 'react';
// import { useFormState } from 'react-dom'; // Deprecated in React 19
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createVanBanQuyPhamPhapLuat, updateVanBanQuyPhamPhapLuat } from '@/lib/actions/van-ban-quy-pham-phap-luat';
import { createVanBanChiDao, updateVanBanChiDao } from '@/lib/actions/van-ban-chi-dao';

interface VanBanFormProps {
    type: 'quy-pham-phap-luat' | 'chi-dao';
    document?: {
        id: string;
        kyHieu: string;
        trichYeu: string;
        coQuanBanHanh: string;
        ngayBanHanh: Date;
        tepDinhKem: string | null;
        tenTepDinhKem: string | null;
    };
    onSuccess?: () => void;
}

export default function VanBanForm({ type, document, onSuccess }: VanBanFormProps) {
    const isEdit = !!document;
    const [file, setFile] = useState<File | null>(null);

    // Choose the appropriate action based on type
    const createAction = type === 'quy-pham-phap-luat' ? createVanBanQuyPhamPhapLuat : createVanBanChiDao;
    const updateAction = type === 'quy-pham-phap-luat' ? updateVanBanQuyPhamPhapLuat : updateVanBanChiDao;

    const [state, formAction, isPending] = useActionState(
        async (_prevState: any, formData: FormData) => {
            if (isEdit) {
                return await updateAction(document.id, formData);
            } else {
                return await createAction(_prevState, formData);
            }
        },
        { message: '' }
    );

    useEffect(() => {
        if (state?.success && onSuccess) {
            onSuccess();
        }
    }, [state, onSuccess]);

    // Format date for input[type="date"]
    const formatDateForInput = (date: Date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <form action={formAction} className="space-y-4">
            {/* Ký hiệu */}
            <div>
                <Label htmlFor="kyHieu">
                    Ký hiệu <span className="text-red-500">*</span>
                </Label>
                <Input
                    id="kyHieu"
                    name="kyHieu"
                    defaultValue={document?.kyHieu || ''}
                    required
                    placeholder="Nhập ký hiệu văn bản"
                />
            </div>

            {/* Trích yếu */}
            <div>
                <Label htmlFor="trichYeu">
                    Trích yếu <span className="text-red-500">*</span>
                </Label>
                <Textarea
                    id="trichYeu"
                    name="trichYeu"
                    defaultValue={document?.trichYeu || ''}
                    required
                    placeholder="Nhập nội dung trích yếu"
                    rows={4}
                />
            </div>

            {/* Cơ quan ban hành */}
            <div>
                <Label htmlFor="coQuanBanHanh">
                    Cơ quan ban hành <span className="text-red-500">*</span>
                </Label>
                <Input
                    id="coQuanBanHanh"
                    name="coQuanBanHanh"
                    defaultValue={document?.coQuanBanHanh || ''}
                    required
                    placeholder="Nhập cơ quan ban hành"
                />
            </div>

            {/* Ngày ban hành */}
            <div>
                <Label htmlFor="ngayBanHanh">
                    Ngày ban hành <span className="text-red-500">*</span>
                </Label>
                <Input
                    id="ngayBanHanh"
                    name="ngayBanHanh"
                    type="date"
                    defaultValue={document ? formatDateForInput(document.ngayBanHanh) : ''}
                    required
                />
            </div>

            {/* Tệp đính kèm */}
            <div>
                <Label htmlFor="file">
                    Tệp đính kèm {isEdit && '(Chọn file mới để thay thế)'}
                </Label>
                {document?.tenTepDinhKem && (
                    <p className="text-sm text-gray-600 mb-2">
                        File hiện tại: {document.tenTepDinhKem}
                    </p>
                )}
                <Input
                    id="file"
                    name="file"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-gray-500 mt-1">
                    Chấp nhận: PDF, DOC, DOCX. Tối đa 50MB.
                </p>
            </div>

            {/* Status message */}
            {state?.message && (
                <div className={`p-3 rounded-md ${state.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    {state.message}
                </div>
            )}

            {/* Submit button */}
            <div className="flex justify-end gap-2">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    {isEdit ? 'Cập nhật' : 'Tạo mới'}
                </Button>
            </div>
        </form>
    );
}
