export function parseDecimalInputToCents(value: unknown): bigint | null {
    const rawValue = String(value ?? '').trim().replace(/\s/g, '');
    if (!rawValue) return BigInt(0);
    const isNegative = rawValue.startsWith('-');
    const unsignedValue = isNegative ? rawValue.slice(1) : rawValue;
    if (!unsignedValue || unsignedValue.includes('-') || /[^0-9.,]/.test(unsignedValue)) return null;

    const commaCount = (unsignedValue.match(/,/g) ?? []).length;
    const dotCount = (unsignedValue.match(/\./g) ?? []).length;
    let normalized = unsignedValue;

    if (commaCount > 0 && dotCount > 0) {
        if (commaCount !== 1) return null;
        const commaIndex = unsignedValue.lastIndexOf(',');
        const integerPart = unsignedValue.slice(0, commaIndex).replace(/\./g, '');
        const decimalPart = unsignedValue.slice(commaIndex + 1);
        normalized = `${integerPart}.${decimalPart}`;
    } else if (commaCount === 1) {
        normalized = unsignedValue.replace(',', '.');
    } else if (commaCount > 1) {
        return null;
    } else if (dotCount > 1) {
        if (!/^\d{1,3}(?:\.\d{3})+$/.test(unsignedValue)) return null;
        normalized = unsignedValue.replace(/\./g, '');
    } else if (dotCount === 1) {
        const [integerPart, decimalPart] = unsignedValue.split('.');
        if (decimalPart.length > 2) {
            if (!/^\d{1,3}\.\d{3}$/.test(unsignedValue)) return null;
            normalized = unsignedValue.replace(/\./g, '');
        } else {
            normalized = `${integerPart}.${decimalPart}`;
        }
    }

    if (!/^\d+(?:\.\d{0,2})?$/.test(normalized)) return null;

    const [integerPart, decimalPart = ''] = normalized.split('.');
    const decimalCents = (decimalPart + '00').slice(0, 2);
    const cents = BigInt(integerPart) * BigInt(100) + BigInt(decimalCents);

    return isNegative ? -cents : cents;
}

export function centsToDecimalString(cents: bigint) {
    const isNegative = cents < BigInt(0);
    const absoluteValue = isNegative ? -cents : cents;
    const integerPart = absoluteValue / BigInt(100);
    const decimalPart = (absoluteValue % BigInt(100)).toString().padStart(2, '0');

    return `${isNegative ? '-' : ''}${integerPart.toString()}.${decimalPart}`;
}

export function centsToVietnameseDecimalString(cents: bigint) {
    const decimalString = centsToDecimalString(cents);
    const isNegative = decimalString.startsWith('-');
    const [integerText, decimalText = '00'] = decimalString.replace('-', '').split('.');
    const groupedInteger = integerText.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${isNegative ? '-' : ''}${groupedInteger},${decimalText.padEnd(2, '0').slice(0, 2)}`;
}

export function normalizeDecimalInput(value: unknown, fieldLabel = 'Giá trị số') {
    const cents = parseDecimalInputToCents(value);
    if (cents === null) {
        throw new Error(`${fieldLabel} không hợp lệ. Vui lòng nhập tối đa 2 chữ số thập phân.`);
    }

    return centsToDecimalString(cents);
}

export function formatVietnameseDecimal(value: unknown) {
    if (typeof value === 'bigint') {
        return centsToVietnameseDecimalString(value * BigInt(100));
    }

    const cents = parseDecimalInputToCents(value);
    if (cents === null) return String(value ?? '');

    return centsToVietnameseDecimalString(cents);
}
