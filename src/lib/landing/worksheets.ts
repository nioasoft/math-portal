import type { WorksheetSlug } from './exercises';

export interface WorksheetTopic {
  slug: WorksheetSlug;
  /** Grade the skill is usually introduced in; groups the pages and orders progression. */
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  /** `column` stacks the operands and leaves room to work underneath. */
  layout: 'line' | 'column' | 'fraction' | 'space';
  /** Generator with matching settings, for families who want to change the numbers. */
  generator: string;
  /** Slug under /help. */
  help: string;
  games: readonly string[];
}

/** Exercises per printed page by layout, balanced against the writing space each one needs. */
export const PER_PAGE: Record<WorksheetTopic['layout'], number> = { line: 20, column: 12, fraction: 14, space: 8 };
export const SHEET_PAGES = 2;

/** Ordered as a learning progression: previous/next links follow this list. */
export const WORKSHEET_TOPICS: readonly WorksheetTopic[] = [
  { slug: 'addition-within-10', grade: 1, layout: 'line', generator: '/worksheet/math?op=add&range=10', help: 'addition', games: ['ten-frame-fill', 'number-bond-split', 'subitize-dots'] },
  { slug: 'subtraction-within-10', grade: 1, layout: 'line', generator: '/worksheet/math?op=sub&range=10', help: 'subtraction', games: ['number-line-jump', 'number-bond-split', 'ten-frame-fill'] },
  { slug: 'comparing-numbers-within-100', grade: 1, layout: 'line', generator: '/worksheet/math?op=add&range=100', help: 'addition', games: ['subitize-dots', 'place-value-builder', 'number-line-jump'] },
  { slug: 'addition-within-20', grade: 1, layout: 'line', generator: '/worksheet/math?op=add&range=20', help: 'addition', games: ['ten-frame-fill', 'number-line-jump', 'number-bond-split'] },
  { slug: 'subtraction-within-20', grade: 1, layout: 'line', generator: '/worksheet/math?op=sub&range=20', help: 'subtraction', games: ['number-line-jump', 'number-bond-split', 'ten-frame-fill'] },
  { slug: 'missing-number-within-20', grade: 1, layout: 'line', generator: '/worksheet/math?op=add&range=20&format=missing', help: 'addition', games: ['number-bond-split', 'balance-scale-equations', 'ten-frame-fill'] },
  { slug: 'addition-within-100-without-regrouping', grade: 2, layout: 'column', generator: '/worksheet/math?op=add&range=100&carry=no', help: 'addition', games: ['place-value-builder', 'exploding-dots', 'addition-mine'] },
  { slug: 'subtraction-within-100-without-regrouping', grade: 2, layout: 'column', generator: '/worksheet/math?op=sub&range=100&carry=no', help: 'subtraction', games: ['subtraction-bridge', 'number-line-jump', 'place-value-builder'] },
  { slug: 'addition-within-100-with-regrouping', grade: 2, layout: 'column', generator: '/worksheet/math?op=add&range=100&carry=yes', help: 'addition', games: ['addition-mine', 'exploding-dots', 'place-value-builder'] },
  { slug: 'subtraction-within-100-with-regrouping', grade: 2, layout: 'column', generator: '/worksheet/math?op=sub&range=100&carry=yes', help: 'subtraction', games: ['subtraction-bridge', 'number-line-jump', 'money-shop'] },
  { slug: 'mixed-addition-subtraction-within-100', grade: 2, layout: 'line', generator: '/worksheet/math?op=addsub&range=100', help: 'subtraction', games: ['balance-scale-equations', 'money-shop', 'number-line-jump'] },
  { slug: 'multiplication-facts', grade: 3, layout: 'line', generator: '/worksheet/math?op=mul&range=100', help: 'multiplication', games: ['multiplication-array', 'array-multiply-slice', 'skip-count-track'] },
  { slug: 'division-facts', grade: 3, layout: 'line', generator: '/worksheet/math?op=div&range=100', help: 'division', games: ['division-share', 'factris-blocks', 'multiplication-factor-tree'] },
  { slug: 'division-with-remainder', grade: 3, layout: 'line', generator: '/worksheet/math?op=div&range=100&rem=1', help: 'division', games: ['division-share', 'long-division-tower', 'factris-blocks'] },
  { slug: 'addition-within-1000', grade: 3, layout: 'column', generator: '/worksheet/math?op=add&range=1000', help: 'addition', games: ['addition-mine', 'place-value-builder', 'estimation-land'] },
  { slug: 'subtraction-within-1000', grade: 3, layout: 'column', generator: '/worksheet/math?op=sub&range=1000', help: 'subtraction', games: ['subtraction-bridge', 'place-value-builder', 'number-line-jump'] },
  { slug: 'multiplying-by-tens-and-hundreds', grade: 3, layout: 'line', generator: '/worksheet/math?op=mul&range=1000', help: 'multiplication', games: ['multiplication-array', 'place-value-builder', 'estimation-land'] },
  { slug: 'multiplying-2-digit-by-1-digit', grade: 4, layout: 'column', generator: '/worksheet/math?op=mul&range=1000', help: 'multiplication', games: ['multiplication-array', 'array-multiply-slice', 'multiplication-factor-tree'] },
  { slug: 'long-division', grade: 4, layout: 'space', generator: '/worksheet/math?op=div&range=1000', help: 'division', games: ['long-division-tower', 'division-share', 'multiplication-factor-tree'] },
  { slug: 'order-of-operations', grade: 4, layout: 'line', generator: '/worksheet/math?op=mul&range=100', help: 'multiplication', games: ['balance-scale-equations', 'algebra-balance', 'word-problem-steps'] },
  { slug: 'rounding-numbers', grade: 4, layout: 'line', generator: '/worksheet/math?op=add&range=10000', help: 'addition', games: ['estimation-land', 'place-value-builder', 'number-line-jump'] },
  { slug: 'equivalent-fractions', grade: 4, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-strip-compare', 'fraction-build', 'fraction-slice'] },
  { slug: 'comparing-fractions', grade: 4, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-strip-compare', 'fraction-number-line', 'fraction-build'] },
  { slug: 'adding-fractions-same-denominator', grade: 4, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-build', 'fraction-slice', 'fraction-number-line'] },
  { slug: 'adding-fractions-different-denominators', grade: 5, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-strip-compare', 'fraction-number-line', 'fraction-build'] },
  { slug: 'multiplying-2-digit-by-2-digit', grade: 5, layout: 'column', generator: '/worksheet/math?op=mul&range=10000', help: 'multiplication', games: ['multiplication-array', 'multiplication-factor-tree', 'estimation-land'] },
  { slug: 'adding-subtracting-decimals', grade: 5, layout: 'column', generator: '/decimals', help: 'decimals', games: ['decimal-addition', 'decimal-number-line', 'decimal-place-value'] },
  { slug: 'multiplying-fractions', grade: 6, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-build', 'fraction-slice', 'percent-of-quantity'] },
  { slug: 'dividing-fractions', grade: 6, layout: 'fraction', generator: '/fractions', help: 'fractions', games: ['fraction-number-line', 'fraction-strip-compare', 'ratio-recipe'] },
  { slug: 'percent-of-a-number', grade: 6, layout: 'line', generator: '/percentage', help: 'percentage', games: ['percent-of-quantity', 'percent-bar', 'percent-discount'] },
  { slug: 'fractions-decimals-percents', grade: 6, layout: 'fraction', generator: '/percentage', help: 'percentage', games: ['percent-bar', 'decimal-number-line', 'percent-discount'] },
];

export const WORKSHEET_SLUGS = WORKSHEET_TOPICS.map((topic) => topic.slug);

export function findWorksheetTopic(slug: string): WorksheetTopic | undefined {
  return WORKSHEET_TOPICS.find((topic) => topic.slug === slug);
}

export function worksheetTopicsForGrade(grade: number): WorksheetTopic[] {
  return WORKSHEET_TOPICS.filter((topic) => topic.grade === grade);
}

const COMPARE: readonly WorksheetSlug[] = ['comparing-numbers-within-100', 'comparing-fractions'];
const MISSING: readonly WorksheetSlug[] = ['missing-number-within-20', 'equivalent-fractions'];

/** Key under `landing.sheet` for the line that tells the child what to do. */
export const sheetInstruction = (slug: WorksheetSlug) => (COMPARE.includes(slug) ? 'compare' : MISSING.includes(slug) ? 'missing' : 'solve');
