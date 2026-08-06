'use client';

import { useState, useEffect } from 'react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus, MapPin, Users, Calendar as CalendarIcon, Filter } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ScheduleForm from './ScheduleForm';
import { deleteLichLamViec, getDonViPNVDuoc } from '@/lib/actions/lich-lam-viec';
import { useRouter, useSearchParams } from 'next/navigation';

interface ScheduleCalendarProps {
    events: any[];
    selectedUnitId?: string;
    initialCalendarDate: {
        year: number;
        month: number;
        day: number;
    };
    isAdmin: boolean;
}

function createCalendarDate(parts: { year: number; month: number; day: number }) {
    return new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0, 0);
}

export default function ScheduleCalendar({ events, selectedUnitId, initialCalendarDate, isAdmin }: ScheduleCalendarProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [currentDate, setCurrentDate] = useState(() => createCalendarDate(initialCalendarDate));
    const [todayDate, setTodayDate] = useState(() => createCalendarDate(initialCalendarDate));
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<any>(null);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [units, setUnits] = useState<any[]>([]);

    // Fetch units for Admin filter
    useEffect(() => {
        if (isAdmin) {
            getDonViPNVDuoc().then(setUnits);
        }
    }, [isAdmin]);

    const handleUnitFilterChange = (unitId: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (unitId === 'all') {
            params.delete('unit');
        } else {
            params.set('unit', unitId);
        }
        router.push(`/lich-lam-viec?${params.toString()}`);
    };

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday start
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    const handlePreviousWeek = () => setCurrentDate(subWeeks(currentDate, 1));
    const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
    const handleToday = () => {
        const now = new Date();
        setCurrentDate(now);
        setTodayDate(now);
    };

    const handleCreateClick = (date?: Date) => {
        setSelectedEvent(null);
        setSelectedDate(date);
        setIsDialogOpen(true);
    };

    const handleEventClick = (event: any, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedEvent(event);
        setIsDialogOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa sự kiện này?')) {
            await deleteLichLamViec(id);
            setIsDialogOpen(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b flex-wrap gap-3">
                <div className="flex items-center gap-4 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-800 capitalize">
                        {format(weekStart, "'Tuần' w, 'Tháng' MM/yyyy", { locale: vi })}
                    </h2>
                    <div className="flex items-center gap-1 bg-gray-100 rounded-md p-1">
                        <Button variant="ghost" size="icon" onClick={handlePreviousWeek} className="h-8 w-8 hover:bg-white text-gray-600">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleToday} className="h-8 px-2 text-sm font-medium hover:bg-white text-gray-600">
                            Hôm nay
                        </Button>
                        <Button variant="ghost" size="icon" onClick={handleNextWeek} className="h-8 w-8 hover:bg-white text-gray-600">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Unit Filter - Admin Only */}
                    {isAdmin && units.length > 0 && (
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-gray-500" />
                            <Select value={selectedUnitId || 'all'} onValueChange={handleUnitFilterChange}>
                                <SelectTrigger className="w-[250px] h-8 text-sm">
                                    <SelectValue placeholder="Chọn đơn vị..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Tất cả đơn vị</SelectItem>
                                    {units.map((unit) => (
                                        <SelectItem key={unit.id} value={unit.id}>
                                            {unit.tenDonVi}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>
                <Button onClick={() => handleCreateClick()} className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-sm">
                    <Plus className="h-4 w-4" />
                    Thêm sự kiện
                </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 flex-1 divide-x divide-gray-100 min-h-[600px] overflow-x-auto">
                {weekDays.map((day) => {
                    const isToday = isSameDay(day, todayDate);
                    const dayEvents = events.filter(event =>
                        isSameDay(new Date(event.batDau), day)
                    );

                    // Split events into morning (before 12:00) and afternoon (12:00 and after)
                    const morningEvents = dayEvents.filter(event => new Date(event.batDau).getHours() < 12);
                    const afternoonEvents = dayEvents.filter(event => new Date(event.batDau).getHours() >= 12);

                    return (
                        <div key={day.toString()} className="flex flex-col min-w-[200px] group">
                            {/* Day Header */}
                            <div className={`p-3 text-center border-b ${isToday ? 'bg-blue-50' : 'bg-gray-50/50'}`}>
                                <p className={`text-sm font-medium uppercase mb-1 ${isToday ? 'text-blue-600' : 'text-gray-500'}`}>
                                    {format(day, 'EEEE', { locale: vi })}
                                </p>
                                <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-base font-bold ${isToday ? 'bg-blue-600 text-white shadow-md' : 'text-gray-900 group-hover:bg-gray-200 transition-colors'}`}>
                                    {format(day, 'd')}
                                </div>
                            </div>

                            {/* Events Container - Split into Morning and Afternoon */}
                            <div className="flex-1 flex flex-col">
                                {/* Morning Section */}
                                <div className="flex-1 border-b border-dashed border-gray-200">
                                    <div className="p-2 pb-1">
                                        <div className="flex items-center gap-1 mb-2">
                                            <div className="h-5 w-1 bg-amber-500 rounded"></div>
                                            <span className="text-xs font-semibold text-amber-700 uppercase">Sáng</span>
                                        </div>
                                        <div className="space-y-2 min-h-[100px]" onClick={() => handleCreateClick(day)}>
                                            {morningEvents.map((event) => (
                                                <div
                                                    key={event.id}
                                                    onClick={(e) => handleEventClick(event, e)}
                                                    className="p-2.5 bg-white border border-l-4 border-l-amber-500 rounded-r-md shadow-sm hover:shadow-md transition-all cursor-pointer"
                                                >
                                                    <p className="font-semibold text-sm text-gray-900 line-clamp-2 leading-tight mb-1">
                                                        {event.tieuDe}
                                                    </p>

                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                                                        <CalendarIcon className="h-3 w-3 text-amber-500" />
                                                        <span className="font-medium text-gray-700">
                                                            {format(new Date(event.batDau), 'HH:mm')} - {format(new Date(event.ketThuc), 'HH:mm')}
                                                        </span>
                                                    </div>

                                                    {event.donVi?.tenDonVi && (
                                                        <div className="text-xs text-blue-600 font-medium mb-1">
                                                            📋 {event.donVi.tenDonVi}
                                                        </div>
                                                    )}

                                                    {event.diaDiem && (
                                                        <div className="flex items-start gap-1.5 text-xs text-gray-500 mb-1">
                                                            <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                                                            <span className="line-clamp-1">{event.diaDiem}</span>
                                                        </div>
                                                    )}

                                                    {event.thanhPhan && (
                                                        <div className="flex items-start gap-1.5 text-xs text-gray-500">
                                                            <Users className="h-3 w-3 mt-0.5 shrink-0" />
                                                            <span className="line-clamp-1 italic">{event.thanhPhan}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Afternoon Section */}
                                <div className="flex-1">
                                    <div className="p-2 pt-1">
                                        <div className="flex items-center gap-1 mb-2">
                                            <div className="h-5 w-1 bg-blue-500 rounded"></div>
                                            <span className="text-xs font-semibold text-blue-700 uppercase">Chiều</span>
                                        </div>
                                        <div className="space-y-2 min-h-[100px]" onClick={() => handleCreateClick(day)}>
                                            {afternoonEvents.map((event) => (
                                                <div
                                                    key={event.id}
                                                    onClick={(e) => handleEventClick(event, e)}
                                                    className="p-2.5 bg-white border border-l-4 border-l-blue-500 rounded-r-md shadow-sm hover:shadow-md transition-all cursor-pointer"
                                                >
                                                    <p className="font-semibold text-sm text-gray-900 line-clamp-2 leading-tight mb-1">
                                                        {event.tieuDe}
                                                    </p>

                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                                                        <CalendarIcon className="h-3 w-3 text-blue-500" />
                                                        <span className="font-medium text-gray-700">
                                                            {format(new Date(event.batDau), 'HH:mm')} - {format(new Date(event.ketThuc), 'HH:mm')}
                                                        </span>
                                                    </div>

                                                    {event.donVi?.tenDonVi && (
                                                        <div className="text-xs text-blue-600 font-medium mb-1">
                                                            📋 {event.donVi.tenDonVi}
                                                        </div>
                                                    )}

                                                    {event.diaDiem && (
                                                        <div className="flex items-start gap-1.5 text-xs text-gray-500 mb-1">
                                                            <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                                                            <span className="line-clamp-1">{event.diaDiem}</span>
                                                        </div>
                                                    )}

                                                    {event.thanhPhan && (
                                                        <div className="flex items-start gap-1.5 text-xs text-gray-500">
                                                            <Users className="h-3 w-3 mt-0.5 shrink-0" />
                                                            <span className="line-clamp-1 italic">{event.thanhPhan}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Dialog Form */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>{selectedEvent ? 'Chỉnh sửa sự kiện' : 'Thêm sự kiện mới'}</DialogTitle>
                        <DialogDescription>
                            Nhập thông tin chi tiết cho lịch làm việc.
                        </DialogDescription>
                    </DialogHeader>
                    <ScheduleForm
                        event={selectedEvent}
                        initialDate={selectedDate}
                        onSuccess={() => setIsDialogOpen(false)}
                        onCancel={() => setIsDialogOpen(false)}
                    />
                    {selectedEvent && (
                        <div className="border-t pt-4 mt-2">
                            <Button variant="ghost" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(selectedEvent.id)}>
                                Xóa sự kiện này
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
