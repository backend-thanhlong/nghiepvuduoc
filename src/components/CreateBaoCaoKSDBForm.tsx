'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { createBaoCaoKSDB } from '@/lib/actions/bao-cao';
import { useEffect, useRef } from 'react';

const initialState = {
    message: '',
    success: false,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button type="submit" disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-blue-300">
            {pending ? 'Đang gửi...' : 'Gửi báo cáo'}
        </button>
    );
}

export default function CreateBaoCaoKSDBForm() {
    // @ts-ignore
    const [state, formAction] = useFormState(createBaoCaoKSDB, initialState);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
        }
    }, [state?.success]);

    return (
        <div className="mb-8 rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-semibold">Gửi báo cáo mới</h2>
            <form ref={formRef} action={formAction} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium">Kỳ báo cáo</label>
                    <input name="kyBaoCao" placeholder="Ví dụ: Tháng 01/2026" className="mt-1 block w-full rounded border p-2" required />
                </div>
                <div>
                    <label className="block text-sm font-medium">Nội dung / Số liệu</label>
                    <textarea name="noiDung" rows={4} className="mt-1 block w-full rounded border p-2" placeholder="Nhập số liệu hoặc ghi chú..." required />
                </div>

                <div className="mt-2">
                    {state?.message && <p className={`mb-2 text-sm ${state.success ? 'text-green-600' : 'text-red-500'}`}>{state.message}</p>}
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
