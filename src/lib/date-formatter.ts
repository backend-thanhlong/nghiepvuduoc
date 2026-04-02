/**
 * Date formatting utilities for consistent server/client rendering
 * Prevents React hydration errors by providing consistent date formatting
 */

/**
 * Format a date to Vietnamese locale string (dd/MM/yyyy)
 * @param date - Date object, ISO string, or timestamp
 * @returns Formatted date string in vi-VN locale
 */
export function formatDateVN(date: Date | string | number): string {
    try {
        const dateObj = typeof date === 'string' || typeof date === 'number'
            ? new Date(date)
            : date;

        if (isNaN(dateObj.getTime())) {
            return '';
        }

        return dateObj.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    } catch (error) {
        console.error('Error formatting date:', error);
        return '';
    }
}

/**
 * Format a date to Vietnamese locale with time (dd/MM/yyyy HH:mm)
 * @param date - Date object, ISO string, or timestamp
 * @returns Formatted datetime string in vi-VN locale
 */
export function formatDateTimeVN(date: Date | string | number): string {
    try {
        const dateObj = typeof date === 'string' || typeof date === 'number'
            ? new Date(date)
            : date;

        if (isNaN(dateObj.getTime())) {
            return '';
        }

        return dateObj.toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch (error) {
        console.error('Error formatting datetime:', error);
        return '';
    }
}

/**
 * Format a date to ISO string for date inputs (yyyy-MM-dd)
 * @param date - Date object, ISO string, or timestamp
 * @returns Formatted date string for HTML date inputs
 */
export function formatDateForInput(date: Date | string | number): string {
    try {
        const dateObj = typeof date === 'string' || typeof date === 'number'
            ? new Date(date)
            : date;

        if (isNaN(dateObj.getTime())) {
            return '';
        }

        return dateObj.toISOString().split('T')[0];
    } catch (error) {
        console.error('Error formatting date for input:', error);
        return '';
    }
}

/**
 * Parse a date string safely
 * @param dateStr - Date string to parse
 * @returns Date object or null if invalid
 */
export function parseDate(dateStr: string): Date | null {
    try {
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? null : date;
    } catch (error) {
        console.error('Error parsing date:', error);
        return null;
    }
}
