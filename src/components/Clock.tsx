'use client';

import { useState, useEffect } from 'react';

export default function Clock({ className }: { className?: string }) {
    const [currentTime, setCurrentTime] = useState<Date>(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    if (!mounted) {
        return (
            <div className={`text-blue-800 font-medium text-sm md:text-base ${className}`}>
                &nbsp;
            </div>
        );
    }

    const dayNames = [
        'Chủ nhật',
        'Thứ hai',
        'Thứ ba',
        'Thứ tư',
        'Thứ năm',
        'Thứ sáu',
        'Thứ bảy'
    ];

    const dayName = dayNames[currentTime.getDay()];
    const day = String(currentTime.getDate()).padStart(2, '0');
    const month = String(currentTime.getMonth() + 1).padStart(2, '0');
    const year = currentTime.getFullYear();
    const hours = String(currentTime.getHours()).padStart(2, '0');
    const minutes = String(currentTime.getMinutes()).padStart(2, '0');
    const seconds = String(currentTime.getSeconds()).padStart(2, '0');

    const dateString = `${dayName}, ${day}/${month}/${year}`;
    const timeString = `${hours}:${minutes}:${seconds}`;

    return (
        <div className={`text-blue-800 font-medium text-sm md:text-base ${className}`}>
            {dateString} | {timeString}
        </div>
    );
}
