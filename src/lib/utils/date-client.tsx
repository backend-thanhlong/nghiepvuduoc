'use client';

import { useState, useEffect } from 'react';
import { formatVietnameseDate } from './date-server';

/**
 * Hook to safely render dates in CLIENT COMPONENTS
 * Prevents hydration mismatch by only rendering after mount
 */
export function useFormattedDate(date: Date | string | number | undefined): string {
    const [formattedDate, setFormattedDate] = useState<string>('');

    useEffect(() => {
        if (!date) return;
        setFormattedDate(formatVietnameseDate(date));
    }, [date]);

    return formattedDate;
}
