/**
 * Exercise sets for the ready-made worksheet pages.
 *
 * An exercise is a list of tokens rather than a string, so one renderer can apply
 * each locale's division sign and separators and draw stacked fractions.
 */
export type Token =
  | { t: 'num'; v: number; digits?: number }
  | { t: 'op'; v: '+' | '-' | '*' | ':' | '=' | '(' | ')' | '%' | '<' | '>' }
  | { t: 'frac'; n: number; d: number; whole?: number }
  | { t: 'blank' }
  /** Localized connecting word, resolved from the `landing.sheet` messages. */
  | { t: 'word'; v: 'of' | 'remainder' | 'toTen' | 'toHundred' | 'toThousand' };

export interface Exercise {
  id: string;
  question: Token[];
  answer: Token[];
}

export type Random = () => number;

/** mulberry32: a fixed seed gives every visitor and crawler the same static first sheet. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const num = (v: number, digits?: number): Token => ({ t: 'num', v, ...(digits ? { digits } : {}) });
const op = (v: Extract<Token, { t: 'op' }>['v']): Token => ({ t: 'op', v });
const frac = (n: number, d: number, whole?: number): Token => ({ t: 'frac', n, d, ...(whole ? { whole } : {}) });
/** Numerator the child fills in; real numerators are never zero. */
export const UNKNOWN = 0;
const blank: Token = { t: 'blank' };
const word = (v: Extract<Token, { t: 'word' }>['v']): Token => ({ t: 'word', v });

const int = (r: Random, min: number, max: number) => Math.floor(r() * (max - min + 1)) + min;
const pick = <T,>(r: Random, items: readonly T[]): T => items[int(r, 0, items.length - 1)];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Simplest form, as a whole number or mixed number where it applies. */
export function simplest(n: number, d: number): Token[] {
  const g = gcd(n, d);
  const [a, b] = [n / g, d / g];
  if (b === 1) return [num(a)];
  return a > b ? [frac(a % b, b, Math.floor(a / b))] : [frac(a, b)];
}

type Draw = { question: Token[]; answer: Token[] };
type Generator = (r: Random) => Draw;

const equation = (question: Token[], ...answer: Token[]): Draw => ({ question: [...question, op('=')], answer });

/** Any-order draws are retried until they satisfy the page's promise, e.g. "without regrouping". */
function until(r: Random, draw: () => [number, number], ok: (a: number, b: number) => boolean): [number, number] {
  for (let i = 0; i < 500; i++) {
    const [a, b] = draw();
    if (ok(a, b)) return [a, b];
  }
  throw new Error('Exercise constraints cannot be satisfied');
}

const carries = (a: number, b: number) => (a % 10) + (b % 10) >= 10;
const borrows = (a: number, b: number) => a % 10 < b % 10;

const add = (min: number, max: number, ok: (a: number, b: number) => boolean = () => true): Generator => (r) => {
  const [a, b] = until(r, () => [int(r, min, max - min), int(r, min, max - min)], (x, y) => x + y <= max && ok(x, y));
  return equation([num(a), op('+'), num(b)], num(a + b));
};
const sub = (min: number, max: number, ok: (a: number, b: number) => boolean = () => true): Generator => (r) => {
  const [a, b] = until(r, () => [int(r, min, max), int(r, min, max)], (x, y) => x > y && ok(x, y));
  return equation([num(a), op('-'), num(b)], num(a - b));
};
const either = (...options: Generator[]): Generator => (r) => pick(r, options)(r);

const divisionWithRemainder: Generator = (r) => {
  const d = int(r, 2, 10);
  const q = int(r, 2, 10);
  const rem = int(r, 1, d - 1);
  return equation([num(d * q + rem), op(':'), num(d)], num(q), word('remainder'), num(rem));
};

const missingNumber: Generator = (r) => {
  const total = int(r, 6, 20);
  const a = int(r, 1, total - 1);
  if (r() < 0.5) return { question: [num(a), op('+'), blank, op('='), num(total)], answer: [num(total - a)] };
  return { question: [num(total), op('-'), blank, op('='), num(total - a)], answer: [num(a)] };
};

const compareNumbers: Generator = (r) => {
  const a = int(r, 10, 99);
  // Half the pairs share a digit pattern (47/74) or a ten (47/42), where children slip.
  const swapped = a % 10 ? (a % 10) * 10 + Math.floor(a / 10) : a + 9;
  const b = pick(r, [swapped, Math.floor(a / 10) * 10 + int(r, 0, 9), int(r, 10, 99)]);
  return { question: [num(a), blank, num(b)], answer: [op(a > b ? '>' : a < b ? '<' : '=')] };
};

const orderOfOperations: Generator = (r) => {
  const [a, b, c] = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)];
  switch (int(r, 0, 5)) {
    case 0: return equation([num(a), op('+'), num(b), op('*'), num(c)], num(a + b * c));
    case 1: return equation([num(b * c + a), op('-'), num(b), op('*'), num(c)], num(a));
    case 2: return equation([op('('), num(a), op('+'), num(b), op(')'), op('*'), num(c)], num((a + b) * c));
    case 3: return equation([num(a), op('+'), num(b * c), op(':'), num(c)], num(a + b));
    case 4: return equation([num(a * b), op('+'), num(b * c), op(':'), num(b)], num(a * b + c));
    default: return equation([op('('), num(a + b), op('-'), num(a), op(')'), op('*'), num(c)], num(b * c));
  }
};

const rounding: Generator = (r) => {
  const [unit, label, max] = pick(r, [[10, 'toTen', 999], [100, 'toHundred', 9999], [1000, 'toThousand', 99999]] as const);
  const [value] = until(r, () => [int(r, unit + 1, max), 0], (v) => v % unit !== 0);
  return { question: [num(value), word(label)], answer: [num(Math.round(value / unit) * unit)] };
};

function properFraction(r: Random, denominators: readonly number[]): [number, number] {
  const d = pick(r, denominators);
  const [n] = until(r, () => [int(r, 1, d - 1), d], (x, y) => gcd(x, y) === 1);
  return [n, d];
}

const equivalentFractions: Generator = (r) => {
  const [n, d] = properFraction(r, [2, 3, 4, 5, 6, 8]);
  const k = int(r, 2, 6);
  return { question: [frac(n, d), op('='), frac(UNKNOWN, d * k)], answer: [num(n * k)] };
};

const compareFractions: Generator = (r) => {
  const denominators = [2, 3, 4, 5, 6, 8, 10];
  const [n1, d1] = properFraction(r, denominators);
  // A third of the pairs share a denominator; the rest need a common one or a benchmark.
  const shared = d1 > 2 && r() < 0.35;
  const [n2, d2] = shared ? [until(r, () => [int(r, 1, d1 - 1), 0], (n) => n !== n1)[0], d1] : properFraction(r, denominators);
  const diff = n1 * d2 - n2 * d1;
  return { question: [frac(n1, d1), blank, frac(n2, d2)], answer: [op(diff > 0 ? '>' : diff < 0 ? '<' : '=')] };
};

const sameDenominator: Generator = (r) => {
  const d = int(r, 3, 12);
  const a = int(r, 1, d - 1);
  const b = int(r, 1, d - 1);
  if (r() < 0.5 || a === b) return equation([frac(a, d), op('+'), frac(b, d)], ...simplest(a + b, d));
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return equation([frac(hi, d), op('-'), frac(lo, d)], ...simplest(hi - lo, d));
};

const differentDenominators: Generator = (r) => {
  const [n1, d1] = properFraction(r, [2, 3, 4, 5, 6, 8]);
  const [n2, d2] = (() => {
    for (;;) {
      const candidate = properFraction(r, [2, 3, 4, 5, 6, 8, 10]);
      if (candidate[1] !== d1) return candidate;
    }
  })();
  const diff = n1 * d2 - n2 * d1;
  if (r() < 0.6 || diff === 0) return equation([frac(n1, d1), op('+'), frac(n2, d2)], ...simplest(n1 * d2 + n2 * d1, d1 * d2));
  const [first, second] = diff > 0 ? [[n1, d1], [n2, d2]] : [[n2, d2], [n1, d1]];
  return equation([frac(first[0], first[1]), op('-'), frac(second[0], second[1])], ...simplest(Math.abs(diff), d1 * d2));
};

const multiplyFractions: Generator = (r) => {
  const [n1, d1] = properFraction(r, [2, 3, 4, 5, 6, 8]);
  if (r() < 0.35) {
    const k = int(r, 2, 12);
    return equation([num(k), op('*'), frac(n1, d1)], ...simplest(k * n1, d1));
  }
  const [n2, d2] = properFraction(r, [2, 3, 4, 5, 7, 9]);
  return equation([frac(n1, d1), op('*'), frac(n2, d2)], ...simplest(n1 * n2, d1 * d2));
};

const divideFractions: Generator = (r) => {
  const [n1, d1] = properFraction(r, [2, 3, 4, 5, 6, 8]);
  if (r() < 0.35) {
    const k = int(r, 2, 6);
    return equation([num(k), op(':'), frac(n1, d1)], ...simplest(k * d1, n1));
  }
  const [n2, d2] = properFraction(r, [2, 3, 4, 5, 6]);
  return equation([frac(n1, d1), op(':'), frac(n2, d2)], ...simplest(n1 * d2, d1 * n2));
};

/** Work in integer tenths/hundredths; floating point only appears when a value is displayed. */
const decimals: Generator = (r) => {
  const digits = pick(r, [1, 2]);
  const scale = 10 ** digits;
  const a = int(r, scale + 1, 20 * scale);
  const b = int(r, 2, 10 * scale);
  const [hi, lo] = a > b ? [a, b] : [b, a + 1 > b ? a - 1 : a];
  const show = (v: number) => num(v / scale, digits);
  return r() < 0.5
    ? equation([show(a), op('+'), show(b)], show(a + b))
    : equation([show(hi), op('-'), show(lo)], show(hi - lo));
};

const percentOf: Generator = (r) => {
  const percent = pick(r, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
  const step = 100 / gcd(percent, 100);
  const whole = step * int(r, Math.ceil(20 / step), Math.floor(400 / step));
  return equation([num(percent), op('%'), word('of'), num(whole)], num((percent * whole) / 100));
};

const fractionToPercent: Generator = (r) => {
  const [n, d] = properFraction(r, [2, 4, 5, 10, 20, 25, 50]);
  const percent = (n * 100) / d;
  // Both forms are asked for, so the child never has to guess which one is wanted.
  return equation([frac(n, d)], num(percent / 100, percent % 10 === 0 ? 1 : 2), op('='), num(percent), op('%'));
};

const generators = {
  'addition-within-10': add(1, 10),
  'subtraction-within-10': sub(1, 10),
  'addition-within-20': add(2, 20, (a, b) => a + b > 10 && a < 20 && b < 20),
  'subtraction-within-20': sub(2, 20, (a) => a > 10),
  'missing-number-within-20': missingNumber,
  'comparing-numbers-within-100': compareNumbers,
  'addition-within-100-without-regrouping': add(11, 99, (a, b) => !carries(a, b)),
  'addition-within-100-with-regrouping': add(12, 100, carries),
  'subtraction-within-100-without-regrouping': sub(11, 99, (a, b) => !borrows(a, b) && a - b >= 10),
  'subtraction-within-100-with-regrouping': sub(12, 99, borrows),
  'mixed-addition-subtraction-within-100': either(add(11, 100), sub(11, 100)),
  'multiplication-facts': (r) => {
    const [a, b] = [int(r, 2, 10), int(r, 2, 10)];
    return equation([num(a), op('*'), num(b)], num(a * b));
  },
  'division-facts': (r) => {
    const [a, b] = [int(r, 2, 10), int(r, 2, 10)];
    return equation([num(a * b), op(':'), num(a)], num(b));
  },
  'division-with-remainder': divisionWithRemainder,
  'addition-within-1000': add(101, 999),
  'subtraction-within-1000': sub(101, 999),
  'multiplying-by-tens-and-hundreds': (r) => {
    const [a, b] = [int(r, 2, 12), int(r, 2, 9) * pick(r, [1, 10, 100])];
    const factor = b < 10 ? pick(r, [10, 100]) : b;
    return equation([num(b < 10 ? a * b : a), op('*'), num(factor)], num((b < 10 ? a * b : a) * factor));
  },
  'multiplying-2-digit-by-1-digit': (r) => {
    const [a, b] = [int(r, 12, 99), int(r, 3, 9)];
    return equation([num(a), op('*'), num(b)], num(a * b));
  },
  'multiplying-2-digit-by-2-digit': (r) => {
    const [a, b] = [int(r, 12, 99), int(r, 12, 99)];
    return equation([num(a), op('*'), num(b)], num(a * b));
  },
  'long-division': (r) => {
    const d = int(r, 3, 9);
    const q = int(r, Math.ceil(100 / d), Math.floor(999 / d));
    return equation([num(d * q), op(':'), num(d)], num(q));
  },
  'order-of-operations': orderOfOperations,
  'rounding-numbers': rounding,
  'equivalent-fractions': equivalentFractions,
  'comparing-fractions': compareFractions,
  'adding-fractions-same-denominator': sameDenominator,
  'adding-fractions-different-denominators': differentDenominators,
  'multiplying-fractions': multiplyFractions,
  'dividing-fractions': divideFractions,
  'adding-subtracting-decimals': decimals,
  'percent-of-a-number': percentOf,
  'fractions-decimals-percents': fractionToPercent,
} satisfies Record<string, Generator>;

export type WorksheetSlug = keyof typeof generators;

/** Facts of one times table: the products both ways round, a missing factor and the matching division. */
export function createTableExercises(table: number, count: number, random: Random): Exercise[] {
  const pool: Draw[] = [];
  for (let k = 1; k <= 10; k++) {
    pool.push(
      equation([num(k), op('*'), num(table)], num(k * table)),
      { question: [num(table), op('*'), blank, op('='), num(k * table)], answer: [num(k)] },
      equation([num(k * table), op(':'), num(table)], num(k)),
    );
    if (k !== table) pool.push(equation([num(table), op('*'), num(k)], num(k * table)));
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = int(random, 0, i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).map((draw) => ({ id: JSON.stringify(draw.question), ...draw }));
}

/** Exactly `count` different exercises; every generator's space is comfortably larger than a sheet. */
export function createExercises(slug: WorksheetSlug, count: number, random: Random): Exercise[] {
  const seen = new Set<string>();
  const exercises: Exercise[] = [];
  for (let attempts = 0; exercises.length < count && attempts < count * 200; attempts++) {
    const draw = generators[slug](random);
    const id = JSON.stringify(draw.question);
    if (seen.has(id)) continue;
    seen.add(id);
    exercises.push({ id, ...draw });
  }
  return exercises;
}
