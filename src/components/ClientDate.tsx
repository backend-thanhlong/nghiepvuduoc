'use client';

import { useFormattedDate } from '@/lib/utils/date';

interface ClientDateProps {
    date: Date | string;
    className?: string;
}

export function ClientDate({ date, className }: ClientDateProps) {
    const formattedDate = useFormattedDate(date);

    return (
        <span className={className} suppressHydrationWarning>
            {formattedDate}
        </span>
    );
}
