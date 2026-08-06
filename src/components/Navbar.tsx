'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { Menu, X, ChevronDown, ChevronUp } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

type NavbarUser = {
    name?: string | null;
    role?: string;
    tenDangNhap?: string;
} | null;

export default function Navbar({ initialUser }: { initialUser: NavbarUser }) {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [adminMenuOpen, setAdminMenuOpen] = useState(false);
    const [introMenuOpen, setIntroMenuOpen] = useState(false);
    const [reportMenuOpen, setReportMenuOpen] = useState(false);
    const [ksdbSubmenuOpen, setKsdbSubmenuOpen] = useState(false);
    const [tt25SubmenuOpen, setTt25SubmenuOpen] = useState(false);
    const [documentMenuOpen, setDocumentMenuOpen] = useState(false);
    const [digitalMenuOpen, setDigitalMenuOpen] = useState(false);
    const [congBoMenuOpen, setCongBoMenuOpen] = useState(false);

    useEffect(() => {
        // Close mobile menu when route changes
        setMobileMenuOpen(false);
        setAdminMenuOpen(false);
        setIntroMenuOpen(false);
        setReportMenuOpen(false);
        setKsdbSubmenuOpen(false);
        setTt25SubmenuOpen(false);
        setDocumentMenuOpen(false);
        setDigitalMenuOpen(false);
        setCongBoMenuOpen(false);
    }, [pathname]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [mobileMenuOpen]);

    const user = initialUser;

    return (
        <nav className="text-blue-900 shadow-sm border-b border-gray-100 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: 'url("/header.png")' }}>
            <div className="container-full">
                <div className="flex h-32 items-center justify-between">
                    {/* Mobile Menu Button - Left Side */}
                    <div className="md:hidden ml-4">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md p-2 text-blue-900 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            <span className="sr-only">Open main menu</span>
                            {mobileMenuOpen ? (
                                <X className="block h-8 w-8" aria-hidden="true" />
                            ) : (
                                <Menu className="block h-8 w-8" aria-hidden="true" />
                            )}
                        </button>
                    </div>

                    {/* Logo Area - Link for Home */}
                    <div className="flex items-center">
                        <Link href="/" className="flex-shrink-0 flex items-center ml-4 md:ml-10 lg:ml-28 h-full">
                            <div className="h-28"></div>
                        </Link>
                    </div>

                    {/* Desktop User Actions */}
                    <div className="hidden md:block">
                        <div className="ml-4 flex items-center md:ml-6 mr-4 md:mr-10 lg:mr-28">
                            {user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="text-blue-900 hover:bg-blue-50 font-medium text-base">
                                            <span className="mr-2">Xin chào, {(user as any)?.tenDangNhap || user?.name}</span>
                                            <ChevronDown className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                        <DropdownMenuItem asChild>
                                            <Link href="/tai-khoan" className="cursor-pointer font-medium">
                                                Tài khoản
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => signOut({ callbackUrl: '/' })}
                                            className="cursor-pointer text-red-600 focus:text-red-600 font-medium"
                                        >
                                            Đăng xuất
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <Link
                                    href="/dang-nhap"
                                    className="rounded-full bg-blue-700 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-800 transition-colors duration-200"
                                >
                                    Đăng nhập
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Menu Drawer */}
            <div
                className={`fixed top-0 left-0 z-50 h-full w-80 max-w-[85vw] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex h-full flex-col overflow-y-auto">
                    {/* Mobile Menu Header */}
                    <div className="flex items-center justify-between border-b border-gray-100 p-4 bg-gray-50">
                        <span className="text-lg font-bold text-blue-900">Danh mục</span>
                        <button
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-md p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    {/* Mobile Menu Items */}
                    <div className="flex-1 px-4 py-6 space-y-2">
                        {/* Home Link */}
                        <Link
                            href="/"
                            className={`block rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname === '/'
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                        >
                            Trang chủ
                        </Link>

                        {/* Introduction Menu - Mobile Accordion */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setIntroMenuOpen(!introMenuOpen)}
                                className={`w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/gioi-thieu')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                    }`}
                            >
                                <span>Giới thiệu</span>
                                {introMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                            {introMenuOpen && (
                                <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                    <Link
                                        href="/gioi-thieu/chuc-nang-nhiem-vu"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Chức năng, nhiệm vụ
                                    </Link>
                                    <Link
                                        href="/gioi-thieu/so-do-to-chuc"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Sơ đồ tổ chức
                                    </Link>
                                    <Link
                                        href="/gioi-thieu/thong-tin-lien-he"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Thông tin liên hệ
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Admin Menu - Mobile Accordion */}
                        {user && user.role === 'ADMIN' && (
                            <div className="space-y-1">
                                <button
                                    onClick={() => setAdminMenuOpen(!adminMenuOpen)}
                                    className={`w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/quan-tri')
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                        }`}
                                >
                                    <span>Quản trị</span>
                                    {adminMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </button>
                                {adminMenuOpen && (
                                    <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                        <Link
                                            href="/quan-tri/don-vi"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Đơn vị
                                        </Link>
                                        <Link
                                            href="/quan-tri/tai-khoan"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Tài khoản
                                        </Link>
                                        <Link
                                            href="/quan-tri/bao-cao-quy-dinh"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Báo cáo quy định
                                        </Link>
                                        <Link
                                            href="/quan-tri/trang-chu"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Quản trị Trang chủ
                                        </Link>
                                        <div className="my-2 border-t border-gray-100"></div>
                                        <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">
                                            Quản lý Giới thiệu
                                        </div>
                                        <Link
                                            href="/quan-tri/gioi-thieu/chuc-nang-nhiem-vu"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Chức năng, nhiệm vụ
                                        </Link>
                                        <Link
                                            href="/quan-tri/gioi-thieu/so-do-to-chuc"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Sơ đồ tổ chức
                                        </Link>
                                        <Link
                                            href="/quan-tri/gioi-thieu/thong-tin-lien-he"
                                            className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            Thông tin liên hệ
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Reports Menu - Mobile Accordion */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setReportMenuOpen(!reportMenuOpen)}
                                className={`w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/bao-cao')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                    }`}
                            >
                                <span>Báo cáo</span>
                                {reportMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                            {reportMenuOpen && (
                                <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                    {/* KSDB Submenu */}
                                    <div className="space-y-1">
                                        <button
                                            onClick={() => setKsdbSubmenuOpen(!ksdbSubmenuOpen)}
                                            className="w-full flex items-center justify-between rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            <span>Thuốc Kiểm soát đặc biệt</span>
                                            {ksdbSubmenuOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                        </button>
                                        {ksdbSubmenuOpen && (
                                            <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                                <Link
                                                    href="/bao-cao/ksdb/business"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Cơ sở kinh doanh dược
                                                </Link>
                                                <Link
                                                    href="/bao-cao/ksdb/medical"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Cơ sở khám, chữa bệnh
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                    {/* TT25 Submenu */}
                                    <div className="space-y-1">
                                        <button
                                            onClick={() => setTt25SubmenuOpen(!tt25SubmenuOpen)}
                                            className="w-full flex items-center justify-between rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                        >
                                            <span>Báo cáo TT25</span>
                                            {tt25SubmenuOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                        </button>
                                        {tt25SubmenuOpen && (
                                            <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                                <Link
                                                    href="/bao-cao/tt25/dashboard"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Dashboard
                                                </Link>
                                                <Link
                                                    href="/bao-cao/tt25"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Báo cáo chung
                                                </Link>
                                                <Link
                                                    href="/bao-cao/tt25/nhan-luc-dls"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Tình hình nhân lực DLS
                                                </Link>
                                                <Link
                                                    href="/bao-cao/tt25/gia-tri-thuoc"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Giá trị thuốc đã sử dụng
                                                </Link>
                                                <Link
                                                    href="/bao-cao/tt25/he-thong-cung-ung"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Hệ thống cung ứng
                                                </Link>
                                                <Link
                                                    href="/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu"
                                                    className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                >
                                                    Chất lượng thuốc, nguyên liệu làm thuốc
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                    <a
                                        href="https://khoduoc.nvdcantho.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Báo cáo mua sắm
                                    </a>
                                    <a
                                        href="https://khoduoc.nvdcantho.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Báo cáo Xuất-Nhập-Tồn
                                    </a>
                                    <a
                                        href="https://adr-liart.vercel.app/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Báo cáo ADR
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* Chuyển đổi số Menu - Mobile Accordion */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setDigitalMenuOpen(!digitalMenuOpen)}
                                className="w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors text-gray-700 hover:bg-gray-50 hover:text-blue-600"
                            >
                                <span>Chuyển đổi số</span>
                                {digitalMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                            {digitalMenuOpen && (
                                <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                    <a
                                        href="https://khoduoc.nvdcantho.com/"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Dashboard Sử dụng thuốc
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* Documents Menu -Mobile Accordion */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setDocumentMenuOpen(!documentMenuOpen)}
                                className={`w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/van-ban')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                    }`}
                            >
                                <span>Văn bản</span>
                                {documentMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                            {documentMenuOpen && (
                                <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                    <Link
                                        href="/van-ban/quy-pham-phap-luat"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Văn bản quy phạm pháp luật
                                    </Link>
                                    <Link
                                        href="/van-ban/chi-dao"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Văn bản chỉ đạo
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Công bố thông tin Menu - Mobile Accordion */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setCongBoMenuOpen(!congBoMenuOpen)}
                                className={`w-full flex items-center justify-between rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/cong-bo-thong-tin')
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                    }`}
                            >
                                <span>Công bố thông tin</span>
                                {congBoMenuOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </button>
                            {congBoMenuOpen && (
                                <div className="ml-4 space-y-1 border-l-2 border-gray-100 pl-2">
                                    <Link
                                        href="/cong-bo-thong-tin/danh-sach-gsp"
                                        className="block rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                    >
                                        Danh sách công bố GSP
                                    </Link>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Work Schedule Link - Mobile (Only for Phòng Nghiệp vụ Dược or ADMIN) */}
                    {user && ((user as any).loaiDonVi === 'Phòng Nghiệp vụ Dược' || (user as any).role === 'ADMIN') && (
                        <Link
                            href="/lich-lam-viec"
                            className={`block rounded-md px-4 py-3 text-base font-medium transition-colors ${pathname.startsWith('/lich-lam-viec')
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                        >
                            Lịch làm việc
                        </Link>
                    )}


                    {/* Mobile User Actions */}
                    <div className="border-t border-gray-100 p-4 bg-gray-50">
                        {user ? (
                            <div className="space-y-3">
                                <div className="text-sm text-gray-600">
                                    Xin chào, <span className="font-semibold text-blue-900">{(user as any)?.tenDangNhap || user?.name}</span>
                                </div>
                                <Link
                                    href="/tai-khoan"
                                    className="block w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                                >
                                    Tài khoản
                                </Link>
                                <Button
                                    variant="ghost"
                                    className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                                    onClick={() => signOut({ callbackUrl: '/' })}
                                >
                                    Đăng xuất
                                </Button>
                            </div>
                        ) : (
                            <Link
                                href="/dang-nhap"
                                className="block w-full rounded-md bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
                            >
                                Đăng nhập
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav >
    );
}
