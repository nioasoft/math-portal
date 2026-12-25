import { Locale } from '@/i18n/config';

export interface MathNotation {
  division: string;
  /** Primary schools in Germany and Russia write a raised dot, everyone else a cross. */
  multiplication: string;
  /** What separates a number from its percent sign (DIN, RAE and Russian typography use a space). */
  percentGap: string;
  decimal: string;
  thousands: string;
}

/**
 * Math notation configurations for each supported locale.
 * These match the values in messages/{locale}/math.json
 *
 * - Hebrew (he): Uses ":" for division (Israeli notation)
 * - English (en): Uses "÷" for division
 * - Arabic (ar): Uses "÷" for division
 * - German (de): Uses ":" for division, "," for decimals
 * - Spanish (es): Uses "÷" for division, "," for decimals
 * - Russian (ru): Uses "÷" for division, "," for decimals, space for thousands
 * - Chinese (zh): Uses "÷" for division (mainland primary-school notation); the
 *   ":" division symbol is Israeli convention, not a global default.
 */
const notations: Record<Locale, MathNotation> = {
  he: { division: ':', multiplication: '×', percentGap: '', decimal: '.', thousands: ',' },
  en: { division: '÷', multiplication: '×', percentGap: '', decimal: '.', thousands: ',' },
  ar: { division: '÷', multiplication: '×', percentGap: '', decimal: '.', thousands: ',' },
  de: { division: ':', multiplication: '·', percentGap: '\u00a0', decimal: ',', thousands: '.' },
  es: { division: '÷', multiplication: '×', percentGap: '\u00a0', decimal: ',', thousands: '.' },
  ru: { division: '÷', multiplication: '·', percentGap: '\u00a0', decimal: ',', thousands: ' ' },
  zh: { division: '÷', multiplication: '×', percentGap: '', decimal: '.', thousands: ',' },
};

/**
 * Get math notation configuration for a given locale
 */
export function getMathNotation(locale: Locale): MathNotation {
  return notations[locale];
}

/**
 * Format a number with the locale-specific decimal and thousands separators
 */
export function formatNumber(num: number, locale: Locale): string {
  const notation = notations[locale];
  const parts = num.toString().split('.');

  // Add thousands separators to integer part
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, notation.thousands);

  // Join with locale-specific decimal separator
  return parts.join(notation.decimal);
}

/** Exactly `digits` decimals, trailing zeros included. */
export function formatFixed(num: number, digits: number, locale: Locale): string {
  const [whole, decimals] = num.toFixed(digits).split('.');
  return decimals ? `${formatNumber(Number(whole), locale)}${notations[locale].decimal}${decimals}` : formatNumber(Number(whole), locale);
}

/** Printed sign for an operator written in the engines' ASCII form. */
export function operatorSymbol(operator: string, locale: Locale): string {
  switch (operator) {
    case '*': return notations[locale].multiplication;
    case ':':
    case '/': return notations[locale].division;
    case '-': return '−';
    default: return operator;
  }
}

/**
 * Get the division symbol for a locale
 */
export function getDivisionSymbol(locale: Locale): string {
  return notations[locale].division;
}

/**
 * React hook for using math notation - use this in client components
 * For server components, use getMathNotation directly with the locale param
 */
export function useMathNotation(locale: Locale): MathNotation {
  return notations[locale];
}
