function normalizeToDate(value: Date | string | number): Date | null {
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

const VIETNAM_TIME_ZONE = 'Asia/Ho_Chi_Minh';

export function getVietnameseDateParts(value: Date | string | number): { day: string; month: string; year: string } | null {
    const date = normalizeToDate(value);
    if (!date) return null;

    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: VIETNAM_TIME_ZONE,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).formatToParts(date);
    const day = parts.find((part) => part.type === 'day')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const year = parts.find((part) => part.type === 'year')?.value;

    return day && month && year ? { day, month, year } : null;
}

function toIsoDate(value: Date | string | number): string {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const parts = getVietnameseDateParts(value);
    return parts ? `${parts.year}-${parts.month}-${parts.day}` : '';
}

export function formatVietnameseDate(date: Date | string | number): string {
    const isoDate = toIsoDate(date);
    if (!isoDate) return '';

    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
}

export function formatDateForInputValue(date: Date | string | number | null | undefined): string {
    if (!date) return '';
    return toIsoDate(date);
}

export function formatDateTimeLocalInputValue(date: Date | string | number | null | undefined): string {
    if (!date) return '';

    const parsedDate = normalizeToDate(date);
    return parsedDate ? parsedDate.toISOString().slice(0, 16) : '';
}
