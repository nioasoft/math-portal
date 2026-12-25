/**
 * Problem generators for the topic worksheets, with the URL parameters each one accepts.
 * Pure apart from Math.random, so the invariants are covered by unit tests.
 */
import { pickParam } from '@/lib/useWorksheetParams';

const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(items: readonly T[]): T => items[random(0, items.length - 1)];
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Up to `count` distinct problems; gives up instead of looping when the supply is exhausted. */
function collect<P>(count: number, make: () => P, keyOf: (problem: P) => string): (P & { id: string })[] {
    const problems = new Map<string, P & { id: string }>();
    for (let attempt = 0; attempt < count * 50 && problems.size < count; attempt++) {
        const problem = make();
        const id = keyOf(problem);
        if (!problems.has(id)) problems.set(id, { ...problem, id });
    }
    return [...problems.values()];
}

export type Level = 'easy' | 'medium' | 'hard';
export const LEVELS: readonly Level[] = ['easy', 'medium', 'hard'];
export interface LevelSettings { level: Level }

const levelParser = (fallback: Level) => (params: URLSearchParams): LevelSettings => ({ level: pickParam(params, 'level', LEVELS, fallback) });
export const levelToParams = ({ level }: LevelSettings) => ({ level });

/* ---------- Sequences: ?level=easy|medium|hard ---------- */

export interface SeriesProblem {
    id: string;
    sequence: number[];
    hidden: number;
    step: { operator: '+' | '-' | '*' | ':'; value: number };
}
export const parseSeriesParams = levelParser('easy');

export function createSeries({ level }: LevelSettings): SeriesProblem[] {
    return collect(15, () => {
        const build = (start: number, next: (value: number) => number) => {
            const sequence = [start];
            while (sequence.length < 5) sequence.push(next(sequence[sequence.length - 1]));
            return sequence;
        };
        let step: SeriesProblem['step'];
        let sequence: number[];
        if (level === 'easy') {
            const value = random(1, 5);
            step = { operator: '+', value };
            sequence = build(random(1, 20), n => n + value);
        } else if (level === 'medium') {
            const down = Math.random() < 0.5;
            const value = down ? random(2, 11) : random(5, 14);
            step = { operator: down ? '-' : '+', value };
            sequence = down ? build(Math.max(random(20, 69), value * 4), n => n - value) : build(random(1, 50), n => n + value);
        } else {
            const value = random(2, 3);
            sequence = build(random(1, value === 2 ? 12 : 6), n => n * value);
            step = { operator: '*', value };
            if (Math.random() < 0.4) {
                sequence.reverse();
                step = { operator: ':', value };
            }
        }
        // The first number always stays visible.
        return { sequence, step, hidden: random(1, 4) };
    }, problem => problem.sequence.join('-'));
}

/* ---------- Units: ?type=length|weight|time|mixed ---------- */

export type UnitType = 'length' | 'weight' | 'time' | 'mixed';
export const UNIT_TYPES: readonly UnitType[] = ['length', 'weight', 'time', 'mixed'];
export interface UnitSettings { type: UnitType }
export interface UnitProblem { id: string; value: number; from: string; to: string; answer: number }

export const parseUnitParams = (params: URLSearchParams): UnitSettings => ({ type: pickParam(params, 'type', UNIT_TYPES, 'length') });
export const unitToParams = ({ type }: UnitSettings) => ({ type });

/** [from, to, factor, smallest value, largest value]. Counts of time start at 3: labels are plural in every locale. */
const CONVERSIONS: Record<Exclude<UnitType, 'mixed'>, readonly [string, string, number, number, number][]> = {
    length: [['cm', 'mm', 10, 1, 50], ['m', 'cm', 100, 1, 20], ['km', 'm', 1000, 1, 10]],
    weight: [['kg', 'g', 1000, 1, 20], ['ton', 'kg', 1000, 1, 10]],
    time: [['minutes', 'seconds', 60, 3, 10], ['hours', 'minutes', 60, 3, 10], ['days', 'hours', 24, 3, 10]],
};

export function createUnits({ type }: UnitSettings): UnitProblem[] {
    return collect(15, () => {
        const [from, to, factor, min, max] = pick(CONVERSIONS[type === 'mixed' ? pick(['length', 'weight', 'time'] as const) : type]);
        const value = random(min, max);
        return { value, from, to, answer: value * factor };
    }, problem => `${problem.value}-${problem.from}-${problem.to}`);
}

/* ---------- Fractions: ?level=1..5 ---------- */

export type FractionLevel = '1' | '2' | '3' | '4' | '5';
export const FRACTION_LEVELS: readonly FractionLevel[] = ['1', '2', '3', '4', '5'];
export interface FractionSettings { level: FractionLevel }
export interface Fraction { n: number; d: number; whole: number }
export interface FractionProblem {
    id: string;
    f1: Fraction;
    f2: Fraction | null;
    /** 'simplify' reduces f1; 'expand' rewrites f1 with the denominator of `answer`. */
    op: '+' | '-' | '*' | ':' | 'simplify' | 'expand';
    answer: Fraction;
}

export const parseFractionParams = (params: URLSearchParams): FractionSettings => ({
    level: pickParam(new URLSearchParams({ level: (params.get('level') ?? '').replace(/^level/, '') }), 'level', FRACTION_LEVELS, '1'),
});
export const fractionToParams = ({ level }: FractionSettings) => ({ level });

const fraction = (n: number, d: number, whole = 0): Fraction => ({ n, d, whole });

/** Lowest terms, as a mixed number when the value is 1 or more. */
export function simplify(n: number, d: number): Fraction {
    const common = gcd(n, d);
    return fraction((n % d) / common, d / common, Math.floor(n / d));
}

function solve(op: '+' | '-' | '*' | ':', f1: Fraction, f2: Fraction): Fraction {
    const n1 = f1.whole * f1.d + f1.n;
    const n2 = f2.whole * f2.d + f2.n;
    if (op === '*') return simplify(n1 * n2, f1.d * f2.d);
    if (op === ':') return simplify(n1 * f2.d, f1.d * n2);
    return simplify(n1 * f2.d + (op === '+' ? 1 : -1) * n2 * f1.d, f1.d * f2.d);
}

export function createFractions({ level }: FractionSettings): FractionProblem[] {
    const value = (f: Fraction) => f.whole * f.d + f.n;
    return collect(16, (): Omit<FractionProblem, 'id'> => {
        if (level === '5') {
            const d = random(2, 11);
            if (Math.random() < 0.5) {
                const factor = random(2, 6);
                const n = random(1, 10);
                return { f1: fraction(n * factor, d * factor), f2: null, op: 'simplify', answer: simplify(n, d) };
            }
            const factor = random(2, 6);
            const n = pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter(candidate => gcd(candidate, d) === 1));
            return { f1: fraction(n, d), f2: null, op: 'expand', answer: fraction(n * factor, d * factor) };
        }
        if (level === '4') {
            const [f1, f2] = [fraction(random(1, 5), random(2, 9)), fraction(random(1, 5), random(2, 9))];
            const op = Math.random() < 0.5 ? '*' : ':';
            return { f1, f2, op, answer: solve(op, f1, f2) };
        }
        let f1: Fraction;
        let f2: Fraction;
        const op = Math.random() < 0.5 ? '+' : '-';
        do {
            if (level === '1') {
                const d = random(3, 10);
                [f1, f2] = [fraction(random(1, d - 1), d), fraction(random(1, d - 1), d)];
            } else if (level === '2') {
                const base = random(2, 6);
                const multiple = base * random(2, 3);
                [f1, f2] = [fraction(random(1, base - 1), base), fraction(random(1, multiple - 1), multiple)];
                if (Math.random() < 0.5) [f1, f2] = [f2, f1];
            } else {
                const d = random(3, 8);
                [f1, f2] = [fraction(random(1, d - 1), d, random(1, 4)), fraction(random(1, d - 1), d, random(1, 4))];
            }
            // A difference of zero is not an exercise; every denominator above offers an alternative.
        } while (op === '-' && value(f1) * f2.d === value(f2) * f1.d);
        if (op === '-' && value(f1) * f2.d < value(f2) * f1.d) [f1, f2] = [f2, f1];
        return { f1, f2, op, answer: solve(op, f1, f2) };
    }, ({ f1, f2, op, answer }) => [op, f1.whole, f1.n, f1.d, f2 ? `${f2.whole} ${f2.n} ${f2.d}` : op === 'expand' ? answer.d : ''].join('_'));
}

/* ---------- Geometry: ?topic=rect|triangle|angle|circle ---------- */

export type GeometryTopic = 'rect' | 'triangle' | 'angle' | 'circle';
export const GEOMETRY_TOPICS: readonly GeometryTopic[] = ['rect', 'triangle', 'angle', 'circle'];
export interface GeometrySettings { topic: GeometryTopic }
export const parseGeometryParams = (params: URLSearchParams): GeometrySettings => ({ topic: pickParam(params, 'topic', GEOMETRY_TOPICS, 'rect') });
export const geometryToParams = ({ topic }: GeometrySettings) => ({ topic });

type GeometryFigure =
    | { topic: 'rect'; width: number; height: number }
    | { topic: 'triangle'; base: number; height: number }
    | { topic: 'angle'; degrees: number }
    | { topic: 'circle'; radius: number };

export type GeometryProblem = GeometryFigure & { id: string };

export function createGeometry({ topic }: GeometrySettings): GeometryProblem[] {
    return collect(12, (): GeometryFigure => {
        if (topic === 'rect') {
            const width = random(2, 9);
            return { topic, width, height: width < 9 && Math.random() < 0.2 ? width : random(2, 8) };
        }
        if (topic === 'triangle') return { topic, base: random(4, 12), height: random(3, 9) };
        if (topic === 'circle') return { topic, radius: random(2, 15) };
        const type = Math.random();
        return { topic, degrees: type < 0.45 ? random(15, 80) : type < 0.5 ? 90 : type < 0.95 ? random(100, 165) : 180 };
    }, problem => Object.values(problem).join('-'));
}

/* ---------- Decimals: ?op=mixed|add|sub&digits=1|2|mixed ---------- */

export type DecimalOperation = 'mixed' | 'add' | 'sub';
export type DecimalDigits = '1' | '2' | 'mixed';
export const DECIMAL_OPERATIONS: readonly DecimalOperation[] = ['mixed', 'add', 'sub'];
export const DECIMAL_DIGITS: readonly DecimalDigits[] = ['1', '2', 'mixed'];
export interface DecimalSettings { op: DecimalOperation; digits: DecimalDigits }
/** Values are whole hundredths, so sums and differences are exact. */
export interface DecimalOperand { hundredths: number; digits: number }
export interface DecimalProblem { id: string; op: '+' | '-'; a: DecimalOperand; b: DecimalOperand; answer: DecimalOperand }

export const parseDecimalParams = (params: URLSearchParams): DecimalSettings => ({
    op: pickParam(params, 'op', DECIMAL_OPERATIONS, 'mixed'),
    digits: pickParam(params, 'digits', DECIMAL_DIGITS, '2'),
});
export const decimalToParams = ({ op, digits }: DecimalSettings) => ({ op, digits });

export function createDecimals({ op: operation, digits }: DecimalSettings): DecimalProblem[] {
    return collect(18, (): Omit<DecimalProblem, 'id'> => {
        const op = operation === 'mixed' ? pick(['+', '-'] as const) : operation === 'add' ? '+' : '-';
        const flip = Math.random() < 0.5;
        const places = digits === 'mixed' ? (flip ? [1, 2] : [2, 1]) : [Number(digits), Number(digits)];
        const operand = (max: number, decimals: number): DecimalOperand => {
            if (decimals === 1) return { hundredths: random(11, max * 10 - 1) * 10, digits: 1 };
            const hundredths = random(110, max * 100 - 1);
            // With mixed lengths the second decimal has to be a real one.
            return { hundredths: digits === 'mixed' && hundredths % 10 === 0 ? hundredths + random(1, 9) : hundredths, digits: 2 };
        };
        let a = operand(100, places[0]);
        let b = operand(50, places[1]);
        if (op === '-' && b.hundredths > a.hundredths) [a, b] = [b, a];
        if (op === '-' && a.hundredths === b.hundredths) a = { ...a, hundredths: a.hundredths + 100 };
        return { op, a, b, answer: { hundredths: op === '+' ? a.hundredths + b.hundredths : a.hundredths - b.hundredths, digits: Math.max(a.digits, b.digits) } };
    }, ({ a, b, op }) => `${a.hundredths}${op}${b.hundredths}`);
}

/* ---------- Percentages and ratios: ?level=easy|medium|hard ---------- */

export interface PercentageProblem { id: string; percent: number; total: number; answer: number }
export const parsePercentageParams = levelParser('medium');

export function createPercentages({ level }: LevelSettings): PercentageProblem[] {
    return collect(20, () => {
        // Easy and hard sheets have whole answers only; medium keeps halves such as 25% of 10.
        const percent = level === 'easy' ? pick([10, 20, 25, 50])
            : level === 'hard' ? random(1, 19) * 5
                : pick([10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]);
        const total = level === 'easy' ? random(1, 10) * 20 : level === 'hard' ? random(5, 50) * 20 : random(1, 20) * 10;
        return { percent, total, answer: (percent * total) / 100 };
    }, problem => `${problem.percent}-${problem.total}`);
}

/** a : b = c : d, with one of the four terms to find. */
export interface RatioProblem { id: string; terms: [number, number, number, number]; hidden: number }
export const parseRatioParams = levelParser('medium');

export function createRatios({ level }: LevelSettings): RatioProblem[] {
    const [max, smallestFactor, largestFactor] = level === 'easy' ? [5, 2, 5] : level === 'medium' ? [9, 2, 6] : [12, 4, 12];
    return collect(15, () => {
        const a = random(1, max);
        const b = pick(Array.from({ length: max }, (_, i) => i + 1).filter(value => value !== a));
        const factor = random(smallestFactor, largestFactor);
        // Easy sheets only scale up; the others also ask for a term of the smaller ratio.
        return { terms: [a, b, a * factor, b * factor] as RatioProblem['terms'], hidden: level === 'easy' ? random(2, 3) : random(0, 3) };
    }, problem => problem.terms.join('-'));
}

/* ---------- Word problems: ?grade=1..6 ---------- */

export type WordGrade = '1' | '2' | '3' | '4' | '5' | '6';
export const WORD_GRADES: readonly WordGrade[] = ['1', '2', '3', '4', '5', '6'];
export interface WordSettings { grade: WordGrade }
export const parseWordParams = (params: URLSearchParams): WordSettings => ({ grade: pickParam(params, 'grade', WORD_GRADES, '1') });
export const wordToParams = ({ grade }: WordSettings) => ({ grade });
