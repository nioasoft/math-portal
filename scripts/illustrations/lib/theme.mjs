/**
 * Design tokens for the illustration set. The brand and toy colours mirror
 * `src/app/globals.css`; everything else is a tint or shade derived from them.
 */
export const C = {
  orange: '#f97316',
  orangeDark: '#ea580c',
  orangeLight: '#fed7aa',
  cream: '#fef7ed',
  toyCream: '#fff3e0',
  navy: '#1e3a5f',
  navyLight: '#3b5a80',
  navyDeep: '#152b49',
  coral: '#ff6b6b',
  sun: '#ffd93d',
  mint: '#6bcb77',
  sky: '#4d96ff',
  grape: '#9b5de5',
  blush: '#ff9a9e',
  ocean: '#0077b6',
  ground: '#ede0d4',
  white: '#ffffff',
  paper: '#fffdf9',
  line: '#c9d6e6',
  wood: '#e2a76b',
  woodDark: '#c98a4d',
  woodLight: '#f0c492',
};

export const SKIN = {
  light: '#ffd9bd',
  warm: '#f3bd93',
  tan: '#d99a6c',
  brown: '#a86b43',
  deep: '#7d4a2d',
};

export const HAIR = {
  black: '#2b2230',
  brown: '#5b3420',
  chestnut: '#8a4b26',
  ginger: '#cf5f24',
  blond: '#eeb64c',
  grey: '#8d93a1',
};

/** Lighten (amt > 0) or darken (amt < 0) a hex colour; amt is -1..1. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? [21, 43, 73] : [255, 255, 255];
  const k = Math.abs(amt);
  const ch = [16, 8, 0].map((s, i) => {
    const v = (n >> s) & 255;
    return Math.round(v + (target[i] - v) * k);
  });
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export const RTL = new Set(['he', 'ar']);
export const LOCALES = ['he', 'en', 'ar', 'de', 'es', 'ru', 'zh'];

/** Same values as `src/lib/math-notation.ts`; render.mjs refuses to run if they drift. */
export const NOTATION = {
  he: { division: ':', multiplication: '×', decimal: '.', thousands: ',' },
  en: { division: '÷', multiplication: '×', decimal: '.', thousands: ',' },
  ar: { division: '÷', multiplication: '×', decimal: '.', thousands: ',' },
  de: { division: ':', multiplication: '·', decimal: ',', thousands: '.' },
  es: { division: '÷', multiplication: '×', decimal: ',', thousands: '.' },
  ru: { division: '÷', multiplication: '·', decimal: ',', thousands: ' ' },
  zh: { division: '÷', multiplication: '×', decimal: '.', thousands: ',' },
};

const LATIN = "'Nunito Variable'";
export const FONT = {
  he: `'Assistant Variable', ${LATIN}`,
  ar: `'Noto Sans Arabic Variable', ${LATIN}`,
  en: LATIN,
  de: LATIN,
  es: LATIN,
  ru: LATIN,
  zh: `${LATIN}, 'Noto Sans SC Variable'`,
};
export const MATH_FONT = LATIN;
