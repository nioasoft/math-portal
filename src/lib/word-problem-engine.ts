export type Operation = '+' | '-' | '*' | ':';

/** Placeholders every template of a kind must contain; translations are tested against this. */
export const WORD_PROBLEM_PLACEHOLDERS = {
    addition: ['a', 'b'],
    subtraction: ['a', 'b'],
    multiplication: ['a', 'b'],
    division: ['a', 'b'],
    largeSum: ['a', 'b'],
    largeDifference: ['a', 'b'],
    largeProduct: ['a', 'b'],
    largeQuotient: ['a', 'b'],
    multiplyAdd: ['a', 'b', 'c'],
    multiplySubtract: ['a', 'b', 'c'],
    addDivide: ['a', 'b', 'c'],
    fractionOf: ['f', 'a'],
    fractionLeft: ['f', 'a'],
    decimalSum: ['a', 'b'],
    decimalDifference: ['a', 'b'],
    decimalProduct: ['a', 'b'],
    percentOf: ['p', 'a'],
    percentDiscount: ['p', 'a'],
    ratioShare: ['m', 'n', 'a'],
    average: ['a', 'b', 'c'],
    proportion: ['a', 'b', 'c'],
} as const;

export type WordProblemKind = keyof typeof WORD_PROBLEM_PLACEHOLDERS;
export type WordProblemCopy = Record<WordProblemKind, string[]>;

export interface WordProblem {
    question: string;
    answer: number;
    /** The calculation, in the locale's notation, for the answer key. */
    expression: string;
    id: string;
}

/** Locale-specific rendering; the engine itself knows no notation. */
export interface WordProblemNotation {
    number: (value: number) => string;
    percent: (value: number) => string;
    /** Prints an engine operator: '*' and ':' differ between locales. */
    operator: (operator: string) => string;
}

export const GRADE_KINDS: Record<number, readonly WordProblemKind[]> = {
    1: ['addition', 'subtraction'],
    2: ['addition', 'subtraction', 'multiplication'],
    3: ['addition', 'subtraction', 'multiplication', 'division'],
    4: ['largeSum', 'largeDifference', 'largeProduct', 'largeQuotient', 'multiplyAdd', 'multiplySubtract', 'addDivide'],
    5: ['largeProduct', 'largeQuotient', 'multiplyAdd', 'multiplySubtract', 'addDivide', 'fractionOf', 'fractionLeft', 'decimalSum', 'decimalDifference', 'percentOf'],
    6: ['multiplySubtract', 'fractionLeft', 'decimalProduct', 'percentOf', 'percentDiscount', 'ratioShare', 'average', 'proportion'],
};

const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
/** Hundredths that are not a whole number, so a decimal exercise always shows decimals. */
const randomHundredths = (min: number, max: number) => {
    const value = random(min, max);
    return value % 100 === 0 ? value + 5 : value;
};
const pick = <T,>(items: readonly T[]): T => items[random(0, items.length - 1)];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

function shuffle<T>(source: readonly T[]): T[] {
    const items = [...source];
    for (let i = items.length - 1; i > 0; i--) {
        const j = random(0, i);
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}

interface Draw {
    /** Numeric placeholders. `p` is a percentage, `n`/`d` make up the `f` fraction. */
    values: Partial<Record<'a' | 'b' | 'c' | 'p' | 'm' | 'n' | 'd', number>>;
    answer: number;
    /** Operands and operators, in the ASCII form that `operator` translates. */
    steps: (number | string)[];
}

/**
 * One calculation per kind. Ranges that templates rely on for grammar (small counts such as the
 * 3–9 below take the plural of paucity in Arabic) must not be widened without checking the copy.
 */
function draw(kind: WordProblemKind, grade: number): Draw {
    switch (kind) {
        case 'addition': {
            const max = grade === 1 ? 20 : 100;
            const a = random(2, max - 2);
            const b = random(2, max - a);
            return { values: { a, b }, answer: a + b, steps: [a, '+', b] };
        }
        case 'subtraction': {
            const a = random(4, grade === 1 ? 20 : 100);
            const b = random(2, a - 2);
            return { values: { a, b }, answer: a - b, steps: [a, '-', b] };
        }
        case 'multiplication': {
            const a = random(2, 10);
            const b = random(2, 10);
            return { values: { a, b }, answer: a * b, steps: [b, '*', a] };
        }
        case 'division': {
            const answer = random(2, 10);
            const b = random(2, 10);
            return { values: { a: answer * b, b }, answer, steps: [answer * b, ':', b] };
        }
        case 'largeSum': {
            const a = random(1200, 5800);
            const b = random(1100, 9999 - a);
            return { values: { a, b }, answer: a + b, steps: [a, '+', b] };
        }
        case 'largeDifference': {
            const a = random(3000, 9999);
            const b = random(1100, a - 500);
            return { values: { a, b }, answer: a - b, steps: [a, '-', b] };
        }
        case 'largeProduct': {
            const a = grade === 4 ? random(24, 99) : random(115, 480);
            const b = grade === 4 ? random(3, 9) : random(12, 36);
            return { values: { a, b }, answer: a * b, steps: [b, '*', a] };
        }
        case 'largeQuotient': {
            const answer = grade === 4 ? random(12, 99) : random(24, 120);
            const b = grade === 4 ? random(3, 9) : random(12, 25);
            return { values: { a: answer * b, b }, answer, steps: [answer * b, ':', b] };
        }
        case 'multiplyAdd': {
            const [a, b, c] = [random(12, 45), random(3, 9), random(11, 60)];
            return { values: { a, b, c }, answer: a * b + c, steps: [b, '*', a, '+', c] };
        }
        case 'multiplySubtract': {
            const [a, b] = [random(6, 25), random(3, 9)];
            // Pay with the next round sum, as in a shop.
            const c = Math.ceil((a * b + 1) / 50) * 50;
            return { values: { a, b, c }, answer: c - a * b, steps: [c, '-', b, '*', a] };
        }
        case 'addDivide': {
            const [answer, c] = [random(14, 40), random(3, 9)];
            const total = answer * c;
            const a = random(12, total - 12);
            return { values: { a, b: total - a, c }, answer, steps: ['(', a, '+', total - a, ')', ':', c] };
        }
        case 'fractionOf':
        case 'fractionLeft': {
            const d = random(3, 8);
            const n = pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter(value => gcd(value, d) === 1));
            const a = d * random(6, 30);
            const part = (a / d) * n;
            const partSteps = n === 1 ? [a, ':', d] : [a, ':', d, '*', n];
            return kind === 'fractionOf'
                ? { values: { n, d, a }, answer: part, steps: partSteps }
                : { values: { n, d, a }, answer: a - part, steps: [a, '-', ...partSteps] };
        }
        case 'decimalSum': {
            const [a, b] = [randomHundredths(105, 995), randomHundredths(105, 995)];
            return { values: { a: a / 100, b: b / 100 }, answer: (a + b) / 100, steps: [a / 100, '+', b / 100] };
        }
        case 'decimalDifference': {
            const a = randomHundredths(405, 995);
            const b = randomHundredths(105, a - 105);
            return { values: { a: a / 100, b: b / 100 }, answer: (a - b) / 100, steps: [a / 100, '-', b / 100] };
        }
        case 'decimalProduct': {
            let tenths = random(12, 98);
            if (tenths % 10 === 0) tenths += 5;
            const b = random(3, 9);
            return { values: { a: tenths / 10, b }, answer: (tenths * b) / 10, steps: [b, '*', tenths / 10] };
        }
        case 'percentOf':
        case 'percentDiscount': {
            const p = pick(grade < 6 ? [10, 20, 25, 50] : kind === 'percentOf' ? [5, 15, 20, 30, 35, 40, 60, 75] : [10, 15, 20, 25, 30, 40]);
            // Multiples of 20 keep every one of these percentages whole.
            const a = 20 * random(3, 30);
            const part = (a / 100) * p;
            const answer = Math.round(kind === 'percentOf' ? part : a - part);
            const partSteps = [a, ':', 100, '*', p];
            return { values: { p, a }, answer, steps: kind === 'percentOf' ? partSteps : [a, '-', ...partSteps] };
        }
        case 'ratioShare': {
            const m = random(2, 7);
            const n = pick([2, 3, 4, 5, 6, 7, 8].filter(value => value !== m && gcd(value, m) === 1));
            const share = random(4, 20);
            const a = (m + n) * share;
            return { values: { m, n, a }, answer: m * share, steps: [a, ':', '(', m, '+', n, ')', '*', m] };
        }
        case 'average': {
            const answer = random(65, 90);
            const [x, y] = [random(-9, 9), random(-9, 9)];
            // Steer clear of three equal scores, whose average needs no calculation.
            const [a, b, c] = x === 0 && y === 0 ? [answer + 4, answer - 3, answer - 1] : [answer + x, answer + y, answer - x - y];
            return { values: { a, b, c }, answer: (a + b + c) / 3, steps: ['(', a, '+', b, '+', c, ')', ':', 3] };
        }
        case 'proportion': {
            const unit = random(4, 25);
            const b = random(3, 5);
            const c = pick([3, 4, 5, 6, 7, 8, 9].filter(value => value !== b));
            return { values: { a: unit * b, b, c }, answer: unit * c, steps: [unit * b, ':', b, '*', c] };
        }
    }
}

/** Numbers and answers share one calculation; translated templates contain no arithmetic. */
export class WordProblemEngine {
    static generateProblem(grade: number, kind: WordProblemKind, copy: WordProblemCopy, notation: WordProblemNotation): WordProblem {
        const { values, answer, steps } = draw(kind, grade);
        const template = pick(copy[kind]);
        const fill = (key: string): string => {
            if (key === 'f') return `${values.n}/${values.d}`;
            const value = values[key as keyof Draw['values']];
            if (value === undefined) throw new Error(`Word problem "${kind}" has no value for {${key}}`);
            return key === 'p' ? notation.percent(value) : notation.number(value);
        };
        const expression = steps
            .map(step => typeof step === 'number' ? notation.number(step) : notation.operator(step))
            .join(' ')
            .replaceAll('( ', '(')
            .replaceAll(' )', ')');
        return {
            question: template.replace(/\{(\w+)\}/g, (_, key: string) => fill(key)),
            answer,
            expression,
            id: `${kind}-${steps.join('')}-${template}`,
        };
    }

    /** A sheet that cycles through all of the grade's problem kinds and never repeats a story while others are left. */
    static generateSheet(count: number, grade: number, copy: WordProblemCopy, notation: WordProblemNotation): WordProblem[] {
        const kinds = GRADE_KINDS[grade] ?? GRADE_KINDS[1];
        const stories: Record<string, string[]> = {};
        const sheet = new Map<string, WordProblem>();
        for (let round = 0; sheet.size < count && round < count * 5; round++) {
            for (const kind of shuffle(kinds)) {
                if (sheet.size === count) break;
                if (!stories[kind]?.length) stories[kind] = shuffle(copy[kind]);
                const story = stories[kind].pop() as string;
                const problem = this.generateProblem(grade, kind, { ...copy, [kind]: [story] }, notation);
                sheet.set(problem.question, problem);
            }
        }
        return [...sheet.values()];
    }
}
