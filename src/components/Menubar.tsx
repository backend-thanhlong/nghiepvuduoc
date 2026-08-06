'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuLabel,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import Clock from './Clock';

type MenubarUser = {
    role?: string;
    loaiDonVi?: string;
} | null;

export default function Menubar({ initialUser }: { initialUser: MenubarUser }) {
    const pathname = usePathname();
    const user = initialUser;

    // State to control dropdown open/close on hover
    const [introOpen, setIntroOpen] = useState(false);
    const [adminOpen, setAdminOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const [digitalOpen, setDigitalOpen] = useState(false);
    const [documentOpen, setDocumentOpen] = useState(false);
    const [congBoOpen, setCongBoOpen] = useState(false);

    return (
        <div className="bg-white border-b border-gray-200 shadow-sm relative">
            <div className="container-full relative flex items-center justify-center h-14">
                <div className="absolute left-0 pl-4 hidden xl:block z-10">
                    <Clock className="text-blue-800 font-medium text-sm" />
                </div>
                <nav className="flex items-center justify-start md:justify-center space-x-1 h-14 overflow-x-auto no-scrollbar w-full z-0">
                    {/* Trang chủ */}
                    <Link
                        href="/"
                        className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors ${pathname === '/'
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                            }`}
                    >
                        Trang chủ
                    </Link>

                    {/* Giới thiệu Dropdown */}
                    <DropdownMenu open={introOpen} onOpenChange={setIntroOpen}>
                        <DropdownMenuTrigger
                            onMouseEnter={() => setIntroOpen(true)}
                            onMouseLeave={() => setIntroOpen(false)}
                            className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none ${pathname.startsWith('/gioi-thieu')
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                }`}
                        >
                            Giới thiệu
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            onMouseEnter={() => setIntroOpen(true)}
                            onMouseLeave={() => setIntroOpen(false)}
                        >
                            <DropdownMenuItem asChild>
                                <Link href="/gioi-thieu/chuc-nang-nhiem-vu" className="w-full cursor-pointer font-semibold">
                                    Chức năng, nhiệm vụ
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/gioi-thieu/so-do-to-chuc" className="w-full cursor-pointer font-semibold">
                                    Sơ đồ tổ chức
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/gioi-thieu/thong-tin-lien-he" className="w-full cursor-pointer font-semibold">
                                    Thông tin liên hệ
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Quản trị Dropdown - Only for ADMIN */}
                    {user && user.role === 'ADMIN' && (
                        <DropdownMenu open={adminOpen} onOpenChange={setAdminOpen}>
                            <DropdownMenuTrigger
                                onMouseEnter={() => setAdminOpen(true)}
                                onMouseLeave={() => setAdminOpen(false)}
                                className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none ${pathname.startsWith('/quan-tri')
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                    }`}
                            >
                                Quản trị ▼
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                onMouseEnter={() => setAdminOpen(true)}
                                onMouseLeave={() => setAdminOpen(false)}
                            >
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/don-vi" className="w-full cursor-pointer font-semibold">
                                        Đơn vị
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/tai-khoan" className="w-full cursor-pointer font-semibold">
                                        Tài khoản
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/bao-cao-quy-dinh" className="w-full cursor-pointer font-semibold">
                                        Báo cáo quy định
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/trang-chu" className="w-full cursor-pointer font-semibold">
                                        Quản trị Trang chủ
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Quản lý Giới thiệu</DropdownMenuLabel>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/gioi-thieu/chuc-nang-nhiem-vu" className="w-full cursor-pointer font-semibold">
                                        Chức năng, nhiệm vụ
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/gioi-thieu/so-do-to-chuc" className="w-full cursor-pointer font-semibold">
                                        Sơ đồ tổ chức
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/quan-tri/gioi-thieu/thong-tin-lien-he" className="w-full cursor-pointer font-semibold">
                                        Thông tin liên hệ
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {/* Báo cáo Dropdown */}
                    <DropdownMenu open={reportOpen} onOpenChange={setReportOpen}>
                        <DropdownMenuTrigger
                            onMouseEnter={() => setReportOpen(true)}
                            onMouseLeave={() => setReportOpen(false)}
                            className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none ${pathname.startsWith('/bao-cao')
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                }`}
                        >
                            Báo cáo
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            onMouseEnter={() => setReportOpen(true)}
                            onMouseLeave={() => setReportOpen(false)}
                        >
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger className="font-semibold">
                                    Thuốc Kiểm soát đặc biệt
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/ksdb/business" className="w-full cursor-pointer font-semibold">
                                            Cơ sở kinh doanh dược
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/ksdb/medical" className="w-full cursor-pointer font-semibold">
                                            Cơ sở khám, chữa bệnh
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger className="font-semibold">
                                    Báo cáo TT25
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/dashboard" className="w-full cursor-pointer font-semibold">
                                            Dashboard
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/nhan-luc-dls" className="w-full cursor-pointer font-semibold">
                                            Tình hình nhân lực DLS
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/gia-tri-thuoc" className="w-full cursor-pointer font-semibold">
                                            Giá trị thuốc đã sử dụng
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/thuoc-trong-nuoc" className="w-full cursor-pointer font-semibold">
                                            Tình hình sử dụng thuốc trong nước
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/he-thong-cung-ung" className="w-full cursor-pointer font-semibold">
                                            Hệ thống cung ứng
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/bao-cao/tt25/chat-luong-thuoc-nguyen-lieu" className="w-full cursor-pointer font-semibold">
                                            Chất lượng thuốc, nguyên liệu làm thuốc
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuItem asChild>
                                <a
                                    href="https://khoduoc.nvdcantho.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full cursor-pointer font-semibold"
                                >
                                    Báo cáo mua sắm
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a
                                    href="https://khoduoc.nvdcantho.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full cursor-pointer font-semibold"
                                >
                                    Báo cáo Xuất-Nhập-Tồn
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a
                                    href="https://adr-liart.vercel.app/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full cursor-pointer font-semibold"
                                >
                                    Báo cáo ADR
                                </a>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Chuyển đổi số Dropdown */}
                    <DropdownMenu open={digitalOpen} onOpenChange={setDigitalOpen}>
                        <DropdownMenuTrigger
                            onMouseEnter={() => setDigitalOpen(true)}
                            onMouseLeave={() => setDigitalOpen(false)}
                            className="px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none text-gray-700 hover:bg-blue-600 hover:text-white"
                        >
                            Chuyển đổi số
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            onMouseEnter={() => setDigitalOpen(true)}
                            onMouseLeave={() => setDigitalOpen(false)}
                        >
                            <DropdownMenuItem asChild>
                                <a
                                    href="https://khoduoc.nvdcantho.com/"
                                    className="w-full cursor-pointer font-semibold"
                                >
                                    Dashboard Sử dụng thuốc
                                </a>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Văn bản Dropdown */}
                    <DropdownMenu open={documentOpen} onOpenChange={setDocumentOpen}>
                        <DropdownMenuTrigger
                            onMouseEnter={() => setDocumentOpen(true)}
                            onMouseLeave={() => setDocumentOpen(false)}
                            className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none ${pathname.startsWith('/van-ban')
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                }`}
                        >
                            Văn bản (Mới)
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            onMouseEnter={() => setDocumentOpen(true)}
                            onMouseLeave={() => setDocumentOpen(false)}
                        >
                            <DropdownMenuItem asChild>
                                <Link href="/van-ban/quy-pham-phap-luat" className="w-full cursor-pointer font-semibold">
                                    Văn bản quy phạm pháp luật
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/van-ban/chi-dao" className="w-full cursor-pointer font-semibold">
                                    Văn bản chỉ đạo
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Công bố thông tin Dropdown */}
                    <DropdownMenu open={congBoOpen} onOpenChange={setCongBoOpen}>
                        <DropdownMenuTrigger
                            onMouseEnter={() => setCongBoOpen(true)}
                            onMouseLeave={() => setCongBoOpen(false)}
                            className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors focus:outline-none ${pathname.startsWith('/cong-bo-thong-tin')
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                }`}
                        >
                            Công bố thông tin
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            onMouseEnter={() => setCongBoOpen(true)}
                            onMouseLeave={() => setCongBoOpen(false)}
                        >
                            <DropdownMenuItem asChild>
                                <Link href="/cong-bo-thong-tin/danh-sach-gsp" className="w-full cursor-pointer font-semibold">
                                    Danh sách công bố GSP
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Lịch làm việc Link - Only for Phòng Nghiệp vụ Dược or ADMIN */}
                    {user && ((user as any).loaiDonVi === 'Phòng Nghiệp vụ Dược' || (user as any).role === 'ADMIN') && (
                        <Link
                            href="/lich-lam-viec"
                            className={`px-4 py-2 text-base font-bold rounded-md whitespace-nowrap transition-colors ${pathname.startsWith('/lich-lam-viec')
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 hover:bg-blue-600 hover:text-white'
                                }`}
                        >
                            Lịch làm việc
                        </Link>
                    )}
                </nav>
            </div >
        </div >
    );
}
