import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/lib/math-notation';

/**
 * Integer hundredths as a decimal in the reader's own notation: 37 → `0.37` (en, he)
 * or `0,37` (de, es, ru). Trailing zeros are dropped, so 40 → `0.4` and 100 → `1`.
 */
export function formatHundredths(hundredths: number, locale: string): string {
  return formatNumber(Math.max(0, Math.floor(hundredths)) / 100, locale as Locale);
}
