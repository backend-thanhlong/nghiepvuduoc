import { auth } from '@/auth';
import { getLichLamViec } from '@/lib/actions/lich-lam-viec';
import ScheduleCalendar from '@/components/lich-lam-viec/ScheduleCalendar';
import { redirect } from 'next/navigation';
import { startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';

export default async function SchedulePage({
    searchParams,
}: {
    searchParams: Promise<{ unit?: string }>;
}) {
    const session = await auth();
    const { unit } = await searchParams; // Await searchParams here
    // @ts-ignore
    const isAuthorized = session?.user && (session.user.loaiDonVi === "Phòng Nghiệp vụ Dược" || session.user.role === 'ADMIN');

    if (!isAuthorized) {
        return (
            <div className="flex h-[calc(100vh-64px)] items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800">Không có quyền truy cập</h1>
                    <p className="text-gray-600 mt-2">Trang này chỉ dành cho cán bộ Phòng Nghiệp vụ Dược.</p>
                </div>
            </div>
        );
    }

    // Default to fetch a broad range to cover month/navigation
    const today = new Date();
    const start = subWeeks(today, 4);
    const end = addWeeks(today, 12);
    const initialCalendarDate = {
        year: today.getFullYear(),
        month: today.getMonth() + 1,
        day: today.getDate(),
    };

    const selectedUnitId = unit;
    const events = await getLichLamViec(start, end, selectedUnitId);

    return (
        <div className="container mx-auto p-6 max-w-[1400px]">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Lịch Làm Việc</h1>
                    <p className="text-gray-500 mt-1">Quản lý lịch làm việc của Phòng Nghiệp vụ Dược</p>
                </div>
            </div>

            <ScheduleCalendar
                events={events}
                selectedUnitId={selectedUnitId}
                initialCalendarDate={initialCalendarDate}
                isAdmin={session.user.role === 'ADMIN'}
            />
        </div>
    );
}
