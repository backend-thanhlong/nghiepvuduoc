/**
 * Server-side date formatting utilities
 * Can be safely used in Server Components
 */

/**
 * Format date consistently on both server and client
 * This prevents hydration errors by avoiding locale-specific formatting differences
 * Use this for SERVER COMPONENTS
 */
export function formatVietnameseDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;

    // Manual formatting to ensure consistency between server and client
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
}
