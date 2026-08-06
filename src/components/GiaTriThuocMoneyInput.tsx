'use client';

import { useEffect, useMemo, useState } from 'react';

type GiaTriThuocMoneyInputProps = {
    id?: string;
    name: string;
    defaultValue?: string | number | null;
    required?: boolean;
    resetSignal?: boolean;
    className?: string;
    onStandardValueChange?: (value: string) => void;
};

const DEFAULT_CLASS_NAME = 'mt-1 block w-full rounded-md border border-gray-300 px-4 py-2 focus:border-blue-500 focus:ring-blue-500';

function formatInteger(value: string) {
    const integerValue = value.replace(/^0+(?=\d)/, '') || '0';
    return integerValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function normalizeFromDisplay(value: string) {
    const trimmedValue = value.trim();
    const [integerRaw, decimalRaw = ''] = trimmedValue.split(',', 2);
    const integerDigits = integerRaw.replace(/\D/g, '') || '0';
    const decimalDigits = decimalRaw.replace(/\D/g, '').slice(0, 2);

    return `${integerDigits.replace(/^0+(?=\d)/, '')}.${decimalDigits.padEnd(2, '0')}`;
}

function formatDisplay(value: string) {
    const hasDecimalSeparator = value.includes(',');
    const [integerRaw, decimalRaw = ''] = value.split(',', 2);
    const integerDisplay = formatInteger(integerRaw.replace(/\D/g, ''));
    const decimalDigits = decimalRaw.replace(/\D/g, '').slice(0, 2);

    if (hasDecimalSeparator) {
        return `${integerDisplay},${decimalDigits}`;
    }

    return integerDisplay;
}

function formatDisplayFromStandard(value: string | number | null | undefined) {
    const rawValue = String(value ?? '0').trim().replace(',', '.');
    const [integerRaw, decimalRaw = ''] = rawValue.split('.', 2);
    const integerDisplay = formatInteger(integerRaw.replace(/\D/g, ''));
    const decimalDigits = decimalRaw.replace(/\D/g, '').padEnd(2, '0').slice(0, 2);

    if (decimalDigits && decimalDigits !== '00') {
        return `${integerDisplay},${decimalDigits}`;
    }

    return integerDisplay;
}

export default function GiaTriThuocMoneyInput({
    id,
    name,
    defaultValue = '0',
    required = true,
    resetSignal = false,
    className = DEFAULT_CLASS_NAME,
    onStandardValueChange,
}: GiaTriThuocMoneyInputProps) {
    const initialDisplayValue = useMemo(() => formatDisplayFromStandard(defaultValue), [defaultValue]);
    const [displayValue, setDisplayValue] = useState(initialDisplayValue);

    useEffect(() => {
        if (resetSignal) {
            setDisplayValue(initialDisplayValue);
        }
    }, [initialDisplayValue, resetSignal]);

    const standardValue = normalizeFromDisplay(displayValue);

    useEffect(() => {
        onStandardValueChange?.(standardValue);
    }, [onStandardValueChange, standardValue]);

    return (
        <>
            <input type="hidden" name={name} value={standardValue} />
            <input
                id={id}
                type="text"
                inputMode="decimal"
                value={displayValue}
                onChange={(event) => setDisplayValue(formatDisplay(event.target.value))}
                onBlur={() => setDisplayValue(formatDisplayFromStandard(standardValue))}
                className={className}
                required={required}
            />
        </>
    );
}
