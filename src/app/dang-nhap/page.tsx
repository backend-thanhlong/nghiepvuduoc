'use client';

import Image from 'next/image';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { authenticate } from '@/lib/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    ArrowRight,
    Eye,
    EyeOff,
    FileText,
    LockKeyhole,
    ShieldCheck,
    UserRound,
    Building2,
} from 'lucide-react';

const highlights = [
    {
        icon: FileText,
        title: 'Báo cáo trực tuyến',
        description: 'Gửi báo cáo nhanh, theo dõi trạng thái xử lý và tập trung dữ liệu về một đầu mối.',
    },
    {
        icon: Building2,
        title: 'Quản lý đơn vị',
        description: 'Đồng bộ tài khoản theo cơ sở, hỗ trợ khai thác thông tin quản lý một cách thống nhất.',
    },
    {
        icon: ShieldCheck,
        title: 'Bảo mật tài khoản',
        description: 'Xác thực bằng tài khoản riêng của từng đơn vị để bảo vệ dữ liệu và lịch sử thao tác.',
    },
];

function LoginButton() {
    const { pending } = useFormStatus();

    return (
        <Button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-xl bg-blue-700 text-base font-semibold text-white shadow-lg shadow-blue-700/20 hover:bg-blue-600"
        >
            {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
            {!pending && <ArrowRight className="size-4" />}
        </Button>
    );
}

export default function LoginPage() {
    const [state, dispatch] = useActionState(authenticate, undefined);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (state?.success) {
            window.location.href = '/';
        }
    }, [state]);

    return (
        <div className="relative overflow-hidden bg-[linear-gradient(180deg,#f7fbff_0%,#eff6ff_48%,#f8fafc_100%)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(29,78,216,0.14),transparent_30%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.18),transparent_28%)]" />

            <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
                <div className="grid items-stretch gap-8 lg:grid-cols-[1.08fr_0.92fr]">
                    <section className="relative overflow-hidden rounded-[32px] bg-slate-900 px-6 py-8 text-white shadow-2xl shadow-blue-950/10 sm:px-8 lg:px-10 lg:py-10">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(29,78,216,0.28),transparent_42%,rgba(14,165,233,0.18))]" />
                        <div className="absolute -right-24 top-10 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />
                        <div className="absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-blue-500/15 blur-3xl" />

                        <div className="relative flex h-full flex-col justify-between gap-8">
                            <div className="space-y-6">
                                <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-blue-100">
                                    Cổng đăng nhập
                                </div>

                                <div className="max-w-2xl">
                                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                        Nền tảng quản lý nghiệp vụ dược trực tuyến
                                    </h1>
                                    <p className="mt-4 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
                                        Đăng nhập để thực hiện báo cáo, quản trị thông tin đơn vị và khai thác dữ liệu nghiệp vụ trên cùng một hệ thống.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                                {highlights.map(({ icon: Icon, title, description }) => (
                                    <div
                                        key={title}
                                        className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm"
                                    >
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12">
                                            <Icon className="size-5 text-cyan-200" />
                                        </div>
                                        <h2 className="mt-4 text-base font-semibold text-white">{title}</h2>
                                        <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="rounded-2xl border border-white/12 bg-white/10 p-4 text-sm text-slate-200 backdrop-blur-sm">
                                Tài khoản được gắn theo từng đơn vị để thuận tiện cho việc gửi báo cáo và theo dõi lịch sử xử lý trên hệ thống.
                            </div>
                        </div>
                    </section>

                    <section className="relative rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-xl shadow-blue-950/10 backdrop-blur sm:p-8">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 ring-1 ring-blue-100">
                                <Image
                                    src="/logo-medical.png"
                                    alt="Logo Nghiệp vụ Dược"
                                    width={44}
                                    height={44}
                                    className="h-11 w-11 object-contain"
                                />
                            </div>
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                                    Phòng Nghiệp vụ Dược
                                </p>
                                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                                    Đăng nhập hệ thống
                                </h2>
                            </div>
                        </div>

                        <p className="mt-5 text-sm leading-6 text-slate-600">
                            Sử dụng tài khoản đã được cấp để truy cập các chức năng báo cáo, tra cứu và quản lý thông tin.
                        </p>

                        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                            <p className="font-semibold">Đăng nhập tài khoản lần đầu</p>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-amber-200 bg-white/70 p-3">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                                        Username
                                    </p>
                                    <p className="mt-1 font-mono text-sm font-semibold">Mã cơ sở KCB</p>
                                </div>
                                <div className="rounded-xl border border-amber-200 bg-white/70 p-3">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                                        Password
                                    </p>
                                    <p className="mt-1 font-mono text-sm font-semibold">123456</p>
                                </div>
                            </div>
                            <p className="mt-3 text-xs leading-5 text-amber-800">
                                Sau khi đăng nhập thành công, nên vào mục Tài khoản để đổi mật khẩu nhằm tăng độ an toàn cho tài khoản của đơn vị.
                            </p>
                        </div>

                        <form action={dispatch} className="mt-8 space-y-5">
                            {state?.error && (
                                <Alert variant="destructive" className="border-red-200 bg-red-50 text-red-700">
                                    <AlertDescription>{state.error}</AlertDescription>
                                </Alert>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="tenDangNhap" className="text-sm font-medium text-slate-700">
                                    Tên đăng nhập
                                </Label>
                                <div className="relative">
                                    <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        id="tenDangNhap"
                                        name="tenDangNhap"
                                        type="text"
                                        required
                                        autoComplete="username"
                                        spellCheck={false}
                                        placeholder="Nhập tên đăng nhập"
                                        className="h-12 rounded-xl border-slate-200 bg-white pl-11 pr-4 text-slate-900 placeholder:text-slate-400"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="matKhau" className="text-sm font-medium text-slate-700">
                                    Mật khẩu
                                </Label>
                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        id="matKhau"
                                        name="matKhau"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        autoComplete="current-password"
                                        placeholder="Nhập mật khẩu"
                                        className="h-12 rounded-xl border-slate-200 bg-white pl-11 pr-12 text-slate-900 placeholder:text-slate-400"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((value) => !value)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                    >
                                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                            </div>

                            <LoginButton />
                        </form>

                        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 ring-1 ring-slate-200">
                            <div className="flex items-start gap-3">
                                <ShieldCheck className="mt-0.5 size-5 text-blue-700" />
                                <p>
                                    Nếu đăng nhập không thành công hoặc tài khoản chưa được cấp, vui lòng liên hệ bộ phận quản trị hệ thống của Phòng Nghiệp vụ Dược.
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
