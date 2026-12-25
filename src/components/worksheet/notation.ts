import type { Locale } from '@/i18n/config';
import { formatFixed, formatNumber, getMathNotation, operatorSymbol } from '@/lib/math-notation';

export interface WorksheetNotation {
    /** Localized separators; grouping spaces never break across lines. */
    number: (value: number) => string;
    /** Exactly `digits` decimals, trailing zeros included. */
    fixed: (value: number, digits: number) => string;
    percent: (value: number) => string;
    /** The printed sign for an engine operator. */
    operator: (operator: string) => string;
}

/** `math-notation` bound to one locale, for use on a printed line. */
export function worksheetNotation(locale: Locale): WorksheetNotation {
    const unbroken = (text: string) => text.replaceAll(' ', '\u00a0');
    const number = (value: number) => unbroken(formatNumber(value, locale));
    return {
        number,
        fixed: (value, digits) => unbroken(formatFixed(value, digits, locale)),
        percent: value => `${number(value)}${getMathNotation(locale).percentGap}%`,
        operator: operator => operatorSymbol(operator, locale),
    };
}
