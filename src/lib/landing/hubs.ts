/** Times tables with their own page. */
export const TIMES_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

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

export const PLAY_TOPIC_WORKSHEETS: Record<PlayTopic, readonly string[]> = {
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
