'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createTaiKhoan } from '@/lib/actions/tai-khoan';
import { useEffect, useRef, useState } from 'react';
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge";

const initialState = {
    message: '',
    errors: undefined,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Đang tạo...' : 'Cấp tài khoản'}
        </Button>
    );
}

export default function CreateTaiKhoanForm({ donVis }: { donVis: any[] }) {
    // @ts-ignore
    const [state, formAction] = useActionState(createTaiKhoan, initialState);
    const formRef = useRef<HTMLFormElement>(null);
    const [selectedDonViId, setSelectedDonViId] = useState('');
    const selectedDonVi = donVis.find((dv) => dv.id === selectedDonViId);

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
            setSelectedDonViId('');
        }
    }, [state?.success]);

    return (
        <Card className="mb-8">
            <CardHeader>
                <CardTitle>Cấp tài khoản cho đơn vị</CardTitle>
            </CardHeader>
            <CardContent>
                <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="donViId">Đơn vị *</Label>
                        <Select name="donViId" required onValueChange={setSelectedDonViId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Chọn đơn vị" />
                            </SelectTrigger>
                            <SelectContent>
                                {donVis.map(dv => (
                                    <SelectItem key={dv.id} value={dv.id}>{dv.tenDonVi} ({dv.maDonVi})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {state?.errors?.donViId && <p className="text-sm text-red-500">{state.errors.donViId}</p>}
                    </div>

                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                        <p className="text-sm font-semibold text-blue-900">Thông tin tài khoản sẽ được tạo tự động</p>
                        <div className="mt-3 space-y-3 text-sm text-blue-950">
                            <div className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2">
                                <span className="text-blue-700">Username</span>
                                <Badge variant="outline" className="border-blue-200 bg-blue-50 font-mono text-blue-900">
                                    {selectedDonVi?.maDonVi || 'Mã đơn vị'}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2">
                                <span className="text-blue-700">Mật khẩu mặc định</span>
                                <Badge variant="outline" className="border-blue-200 bg-blue-50 font-mono text-blue-900">
                                    123456
                                </Badge>
                            </div>
                        </div>
                        <p className="mt-3 text-xs leading-5 text-blue-800">
                            Sau khi cấp, đơn vị đăng nhập lần đầu bằng mã đơn vị và nên đổi mật khẩu ngay trong mục Tài khoản.
                        </p>
                    </div>

                    <div className="col-span-full mt-2">
                        {state?.message && <p className={`mb-2 text-sm ${state.success ? 'text-green-600' : 'text-red-500'}`}>{state.message}</p>}
                        <SubmitButton />
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
