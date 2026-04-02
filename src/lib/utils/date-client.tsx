'use client';

import { useState, useEffect } from 'react';

/**
 * Format date consistently for Vietnamese locale
 * This prevents hydration errors by avoiding locale-specific formatting differences
 */
function formatVietnameseDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;

    // Manual formatting to ensure consistency between server and client
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
}

/**
 * Hook to safely render dates in CLIENT COMPONENTS
 * Prevents hydration mismatch by only rendering after mount
 */
export function useFormattedDate(date: Date | string | undefined): string {
    const [formattedDate, setFormattedDate] = useState<string>('');

    useEffect(() => {
        if (!date) return;
        setFormattedDate(formatVietnameseDate(date));
    }, [date]);

    return formattedDate;
}
