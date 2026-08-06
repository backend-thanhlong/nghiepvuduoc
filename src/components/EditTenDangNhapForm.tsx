'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Pencil } from 'lucide-react';
import { updateTenDangNhap } from '@/lib/actions/tai-khoan';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ActionState = {
    message: string;
    success?: boolean;
    errors?: {
        id?: string[];
        tenDangNhap?: string[];
    };
};

const initialState: ActionState = {
    message: '',
    errors: undefined,
    success: false,
};

type EditTenDangNhapFormProps = {
    taiKhoan: {
        id: string;
        tenDangNhap: string;
        donVi?: {
            tenDonVi?: string | null;
        } | null;
    };
};

function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Đang lưu...' : 'Lưu thay đổi'}
        </Button>
    );
}

export default function EditTenDangNhapForm({ taiKhoan }: EditTenDangNhapFormProps) {
    const [state, formAction] = useActionState(updateTenDangNhap, initialState);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!state?.success) return;

        const timer = window.setTimeout(() => {
            setOpen(false);
        }, 800);

        return () => window.clearTimeout(timer);
    }, [state?.success]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="text-blue-700 hover:text-blue-900">
                    <Pencil className="h-4 w-4" />
                    Đổi tên đăng nhập
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Đổi tên đăng nhập</DialogTitle>
                    <DialogDescription>
                        Cập nhật tên đăng nhập cho {taiKhoan.donVi?.tenDonVi || 'tài khoản này'}.
                    </DialogDescription>
                </DialogHeader>

                <form action={formAction} className="space-y-4">
                    <input type="hidden" name="id" value={taiKhoan.id} />

                    {state?.message && (
                        <Alert className={state.success ? 'border-green-200 bg-green-50 text-green-900' : undefined} variant={state.success ? 'default' : 'destructive'}>
                            <AlertDescription>{state.message}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor={`tenDangNhap-${taiKhoan.id}`}>Tên đăng nhập mới</Label>
                        <Input
                            id={`tenDangNhap-${taiKhoan.id}`}
                            name="tenDangNhap"
                            defaultValue={taiKhoan.tenDangNhap}
                            autoComplete="off"
                            minLength={3}
                            maxLength={50}
                            pattern="[a-zA-Z0-9._-]+"
                            required
                        />
                        {state?.errors?.tenDangNhap && (
                            <p className="text-sm text-red-500">{state.errors.tenDangNhap.join(' ')}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            Chỉ dùng chữ, số, dấu chấm, gạch dưới hoặc gạch ngang. Tên đăng nhập phải là duy nhất.
                        </p>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Hủy
                        </Button>
                        <SubmitButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
