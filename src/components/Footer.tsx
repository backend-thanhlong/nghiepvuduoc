import Link from 'next/link';
import ClientEmailLink from './ClientEmailLink';

export default function Footer() {
    return (
        <footer className="bg-blue-900 text-white shadow-inner mt-auto">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {/* Column 1: Info */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">Phòng Nghiệp vụ Dược</h3>
                        <p className="text-sm text-gray-300">
                            Hệ thống quản lý nghiệp vụ Dược - Sở Y tế Cần Thơ.
                        </p>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">Liên kết nhanh</h3>
                        <ul className="space-y-2 text-sm text-gray-300">
                            <li>
                                <Link href="/" className="hover:text-white hover:underline">
                                    Trang chủ
                                </Link>
                            </li>
                            <li>
                                <Link href="/bao-cao" className="hover:text-white hover:underline">
                                    Báo cáo
                                </Link>
                            </li>
                            <li>
                                <Link href="/dang-nhap" className="hover:text-white hover:underline">
                                    Đăng nhập
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Contact */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">Liên hệ</h3>
                        <div className="text-sm text-gray-300 space-y-2">
                            <p>
                                <span className="font-semibold">Địa chỉ:</span> 71 Lý Tự Trọng, Phường Ninh Kiều, TP.Cần Thơ
                            </p>
                            <p>
                                <span className="font-semibold">Email:</span>{' '}
                                <ClientEmailLink
                                    user="nvdcantho"
                                    domain="gmail.com"
                                    className="hover:text-white hover:underline"
                                />
                            </p>
                            <p>
                                <span className="font-semibold">Điện thoại:</span> 00000
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 border-t border-blue-800 pt-8 text-center text-sm text-gray-400">
                    <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Phòng Nghiệp vụ Dược - Sở Y tế Cần Thơ. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
