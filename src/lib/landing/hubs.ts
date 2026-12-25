import type { Locale } from '@/i18n/config';
import type { WorksheetSlug } from './exercises';

/** Times tables with their own page. */
export const TIMES_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** The chart size children in each country are expected to learn. */
export const chartSize = (locale: Locale): number => (locale === 'en' ? 12 : locale === 'zh' ? 9 : 10);

/** German and Chinese recite the 7s as 1 × 7, 2 × 7…; elsewhere the table's number comes first. */
export const factOrder = (table: number, k: number, locale: Locale): [number, number] =>
  locale === 'de' || locale === 'zh' ? [k, table] : [table, k];

const NUMERALS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** Line of the nine-nine rhyme (九九乘法口诀), smaller factor first: 二三得六, 二五一十, 三七二十一. */
export function multiplicationRhyme(a: number, b: number): string {
  const [low, high] = a < b ? [a, b] : [b, a];
  const product = low * high;
  const [tens, units] = [Math.floor(product / 10), product % 10];
  const spoken = product < 10 ? `得${NUMERALS[product]}` : `${tens === 1 && units ? '' : NUMERALS[tens]}十${NUMERALS[units]}`;
  return `${NUMERALS[low]}${NUMERALS[high]}${spoken}`;
}

export const PLAY_TOPICS = {
  addition: ['ten-frame-fill', 'number-bond-split', 'number-line-jump', 'addition-mine', 'exploding-dots', 'place-value-builder', 'money-shop', 'balance-scale-equations', 'subitize-dots'],
  subtraction: ['subtraction-bridge', 'number-line-jump', 'number-bond-split', 'balance-scale-equations', 'money-shop', 'bar-graph-builder'],
  multiplication: ['multiplication-array', 'array-multiply-slice', 'skip-count-track', 'hundred-chart-colour', 'multiplication-factor-tree', 'factris-blocks', 'geometric-sequence'],
  division: ['division-share', 'long-division-tower', 'factris-blocks', 'multiplication-factor-tree', 'venn-sort'],
  fractions: ['fraction-slice', 'fraction-build', 'fraction-number-line', 'fraction-strip-compare'],
  'decimals-percentages': ['decimal-place-value', 'decimal-number-line', 'decimal-addition', 'percent-bar', 'percent-of-quantity', 'percent-discount'],
  geometry: ['shape-sort-3d', 'tangram-build', 'symmetry-mirror', 'area-perimeter', 'geoboard-shapes', 'angle-builder', 'net-fold', 'volume-cube-fill', 'coordinate-plot'],
  measurement: ['clock-builder', 'ruler-measure', 'weight-balance', 'measure-fill'],
  'word-problems-logic': ['word-problem-bar', 'word-problem-steps', 'pattern-complete', 'number-sequence', 'bar-graph-builder', 'venn-sort', 'algebra-balance'],
} as const satisfies Record<string, readonly string[]>;

export type PlayTopic = keyof typeof PLAY_TOPICS;
export const PLAY_TOPIC_IDS = Object.keys(PLAY_TOPICS) as PlayTopic[];

export const PLAY_TOPIC_WORKSHEETS: Record<PlayTopic, readonly WorksheetSlug[]> = {
  addition: ['addition-within-10', 'addition-within-20', 'addition-within-100-with-regrouping'],
  subtraction: ['subtraction-within-10', 'subtraction-within-20', 'subtraction-within-100-with-regrouping'],
  multiplication: ['multiplication-facts', 'multiplying-by-tens-and-hundreds', 'multiplying-2-digit-by-1-digit'],
  division: ['division-facts', 'division-with-remainder', 'long-division'],
  fractions: ['equivalent-fractions', 'comparing-fractions', 'adding-fractions-same-denominator'],
  'decimals-percentages': ['adding-subtracting-decimals', 'percent-of-a-number', 'fractions-decimals-percents'],
  geometry: ['order-of-operations', 'multiplication-facts'],
  measurement: ['multiplying-by-tens-and-hundreds', 'adding-subtracting-decimals'],
  'word-problems-logic': ['order-of-operations', 'missing-number-within-20', 'comparing-numbers-within-100'],
};

/** Grades each collection is useful for, spanning its games. */
export const PLAY_TOPIC_GRADES: Record<PlayTopic, readonly [number, number]> = {
  addition: [1, 3],
  subtraction: [1, 3],
  multiplication: [2, 5],
  division: [3, 5],
  fractions: [3, 6],
  'decimals-percentages': [4, 6],
  geometry: [1, 6],
  measurement: [1, 5],
  'word-problems-logic': [1, 6],
};
