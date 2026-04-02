'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createTaiKhoan } from '@/lib/actions/tai-khoan';
import { useEffect, useRef } from 'react';
import { Input } from "@/components/ui/input"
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

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
        }
    }, [state?.success]);

    return (
        <Card className="mb-8">
            <CardHeader>
                <CardTitle>Cấp tài khoản cho đơn vị</CardTitle>
            </CardHeader>
            <CardContent>
                <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="donViId">Đơn vị *</Label>
                        <Select name="donViId" required>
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
                    <div className="space-y-2">
                        <Label htmlFor="tenDangNhap">Tên đăng nhập *</Label>
                        <Input id="tenDangNhap" name="tenDangNhap" placeholder="Nhập tên đăng nhập" required minLength={3} />
                        {state?.errors?.tenDangNhap && <p className="text-sm text-red-500">{state.errors.tenDangNhap}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="matKhau">Mật khẩu *</Label>
                        <Input id="matKhau" name="matKhau" type="password" placeholder="Nhập mật khẩu" required minLength={6} />
                        {state?.errors?.matKhau && <p className="text-sm text-red-500">{state.errors.matKhau}</p>}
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
