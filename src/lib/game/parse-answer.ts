import { getMathNotation } from '@/lib/math-notation';
import type { Locale } from '@/i18n/config';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Read a typed number. Children type whichever decimal sign their keyboard has, so
 * both "7,5" and "7.5" count; the locale only settles "1.000", which is a thousand in
 * German and one in English. Returns null for anything that is not one number.
 */
export function parseAnswer(text: string, locale: Locale): number | null {
    const compact = text.replace(/\s/g, '').replace('−', '-');
    const thousands = getMathNotation(locale).thousands.trim();
    const grouped = thousands && new RegExp(`^-?[1-9]\\d{0,2}(${escapeRegExp(thousands)}\\d{3})+$`).test(compact);
    const normalized = grouped ? compact.split(thousands).join('') : compact.replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : null;
}

/**
 * Read a mixed number typed into three boxes. The whole part or the fraction may be
 * left out, but half a fraction or a zero denominator is not an answer yet.
 */
export function parseFractionAnswer(whole: string, numerator: string, denominator: string): number | null {
    const [w, n, d] = [whole, numerator, denominator].map((part) => part.trim());
    if ([w, n, d].some((part) => part !== '' && !/^\d+$/.test(part))) return null;
    if (n === '' && d === '') return w === '' ? null : Number(w);
    if (n === '' || d === '' || Number(d) === 0) return null;
    return Number(w || 0) + Number(n) / Number(d);
}
