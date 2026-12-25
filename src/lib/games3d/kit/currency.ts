import type { Locale } from '@/i18n/config';

interface Currency {
  symbol: string;
  /** Whether the sign is written before the amount ($5) or after it (5 €). */
  position: 'before' | 'after';
  /** Largest value that is a coin; everything above it is a banknote. */
  largestCoin: number;
}

/** Money of the country each language mainly serves. Arabic follows the site's Israeli schools. */
const currencies: Record<Locale, Currency> = {
  he: { symbol: '₪', position: 'before', largestCoin: 10 },
  ar: { symbol: '₪', position: 'before', largestCoin: 10 },
  en: { symbol: '$', position: 'before', largestCoin: 1 },
  de: { symbol: '€', position: 'after', largestCoin: 2 },
  es: { symbol: '€', position: 'after', largestCoin: 2 },
  ru: { symbol: '₽', position: 'after', largestCoin: 10 },
  zh: { symbol: '元', position: 'after', largestCoin: 1 },
};

/** Whole amount with the locale's currency sign, e.g. `₪10`, `$10`, `10 €`. */
export function formatMoney(amount: number, locale: string): string {
  const { symbol, position } = currencies[locale as Locale];
  return position === 'before' ? `${symbol}${amount}` : `${amount}\u00a0${symbol}`;
}

export function isCoin(amount: number, locale: string): boolean {
  return amount <= currencies[locale as Locale].largestCoin;
}
