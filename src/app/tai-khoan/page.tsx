'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { changePassword } from '@/lib/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Đang xử lý...' : 'Đổi mật khẩu'}
        </Button>
    );
}

export default function AccountPage() {
    const { data: session } = useSession();
    const [state, formAction] = useActionState(changePassword, undefined);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Reset form when success
    useEffect(() => {
        if (state?.success) {
            const form = document.getElementById('password-form') as HTMLFormElement;
            if (form) {
                form.reset();
            }
        }
    }, [state?.success]);

    if (!session) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Card>
                    <CardContent className="pt-6">
                        <p className="text-center text-muted-foreground">
                            Bạn cần đăng nhập để xem trang này.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const user = session.user as any;

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Tài khoản</h1>

            <div className="grid gap-6 md:grid-cols-2">
                {/* User Information Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Thông tin tài khoản</CardTitle>
                        <CardDescription>Thông tin cơ bản của bạn</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                                Tên đăng nhập
                            </Label>
                            <p className="text-lg font-medium">{user.tenDangNhap || user.name}</p>
                        </div>
                        <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                                Vai trò
                            </Label>
                            <p className="text-lg font-medium">
                                {user.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}
                            </p>
                        </div>
                        {user.maDonVi && (
                            <div>
                                <Label className="text-sm font-medium text-muted-foreground">
                                    Mã đơn vị
                                </Label>
                                <p className="text-lg font-medium">{user.maDonVi}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Change Password Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Đổi mật khẩu</CardTitle>
                        <CardDescription>
                            Cập nhật mật khẩu của bạn để bảo mật tài khoản
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form id="password-form" action={formAction} className="space-y-4">
                            {state?.error && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{state.error}</AlertDescription>
                                </Alert>
                            )}

                            {state?.success && (
                                <Alert className="bg-green-50 text-green-900 border-green-200">
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <AlertDescription>
                                        Đổi mật khẩu thành công!
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">
                                    Mật khẩu hiện tại <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="currentPassword"
                                        name="currentPassword"
                                        type={showCurrentPassword ? 'text' : 'password'}
                                        required
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showCurrentPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="newPassword">
                                    Mật khẩu mới <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="newPassword"
                                        name="newPassword"
                                        type={showNewPassword ? 'text' : 'password'}
                                        required
                                        minLength={6}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showNewPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Tối thiểu 6 ký tự
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">
                                    Xác nhận mật khẩu mới <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        required
                                        minLength={6}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <SubmitButton />
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
