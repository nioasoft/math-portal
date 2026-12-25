import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    ARITHMETIC_RANGES, DEFAULT_ARITHMETIC, MathEngine, TIMES_TABLES, arithmeticToParams, normalizeArithmetic, parseArithmeticParams,
    type MathOperation, type WorksheetOperation, type WorksheetProblem,
} from '../math-engine';

const levels = [[10, 1], [20, 10], [100, 10], [1000, 100], [10000, 1000], [100000, 10000], [1000000, 100000]];
afterEach(() => vi.restoreAllMocks());

describe('arithmetic difficulty contracts', () => {
    for (const [range, floor] of levels) {
        for (const operation of ['+', '-', '*', ':', '/'] as MathOperation[]) {
            it(`${operation} matches level ${range}, including random endpoints`, () => {
                for (const random of [0, 0.01, 0.49, 0.99, 0.999999, undefined]) {
                    if (random !== undefined) vi.spyOn(Math, 'random').mockReturnValue(random);
                    const problems = MathEngine.generateProblems(20, operation, range);
                    expect(problems.length).toBeGreaterThan(0);
                    expect(new Set(problems.map(p => `${p.num1}:${p.num2}`)).size).toBe(problems.length);
                    for (const { num1, num2 } of problems) {
                        expect(Number.isInteger(num1) && Number.isInteger(num2)).toBe(true);
                        expect(num1).toBeGreaterThan(0);
                        expect(num2).toBeGreaterThan(0);
                        expect(Math.max(num1, num2)).toBeLessThanOrEqual(range);
                        const answer = operation === '+' ? num1 + num2 : operation === '-' ? num1 - num2 : operation === '*' ? num1 * num2 : num1 / num2;
                        expect(Number.isInteger(answer)).toBe(true);
                        expect(answer).toBeGreaterThanOrEqual(0);
                        expect(answer).toBeLessThanOrEqual(range);
                        if (operation === '+') expect(Math.max(num1, num2)).toBeGreaterThanOrEqual(floor);
                        else if (operation === '-') expect(num1).toBeGreaterThanOrEqual(floor);
                        else {
                            expect(operation === '*' ? answer : num1).toBeGreaterThanOrEqual(floor);
                            expect(num2).toBeGreaterThanOrEqual(2);
                            expect(operation === '*' ? num1 : answer).toBeGreaterThanOrEqual(2);
                            if (range <= 100) expect(Math.max(num2, operation === '*' ? num1 : answer)).toBeLessThanOrEqual(10);
                        }
                    }
                    vi.restoreAllMocks();
                }
            });
        }
    }
    it('never generates the reported 9 − 7 at level 100', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        expect(MathEngine.generateProblems(1, '-', 100)[0].num1).toBe(10);
    });
    it('rejects invalid input', () => {
        for (const range of [NaN, -1, 0, 1, Infinity, 10.5, 1000001]) expect(() => MathEngine.generateProblems(20, '+', range)).toThrow();
        for (const count of [0, -1, 101, NaN, 1.5]) expect(() => MathEngine.generateProblems(count, '+', 100)).toThrow();
    });
    it('supports small ranges used by legacy games', () => {
        for (const range of [2, 3, 4, 5]) for (const op of ['+', '-', '*', '/'] as MathOperation[]) {
            const [p] = MathEngine.generateProblems(1, op, range);
            expect(p.num1).toBeGreaterThan(0);
            expect(p.num2).toBeGreaterThan(0);
        }
    });
});


it('every accepted small range and narrow large interval has feasible multiplication facts', () => {
    const ranges = [...Array.from({ length: 1100 }, (_, i) => i + 2), 10001, 100001, 999999];
    for (const random of [0, 0.5, 0.999999]) {
        vi.spyOn(Math, 'random').mockReturnValue(random);
        for (const range of ranges) for (const operation of ['*', '/'] as MathOperation[]) {
            const [p] = MathEngine.generateProblems(1, operation, range);
            const anchor = operation === '*' ? p.num1 * p.num2 : p.num1;
            expect(anchor, `${operation} at ${range}`).toBeGreaterThanOrEqual(MathEngine.difficultyFloor(range));
            expect(anchor, `${operation} at ${range}`).toBeLessThanOrEqual(range);
            expect(Number.isInteger(p.num1 / (operation === '/' ? p.num2 : 1))).toBe(true);
        }
        vi.restoreAllMocks();
    }
});

describe('worksheet settings', () => {
    const operations: WorksheetOperation[] = ['+', '-', '*', ':', '+-', '*:'];
    const parse = (query: string) => parseArithmeticParams(new URLSearchParams(query));
    const generate = (query: string, count = 36) => MathEngine.generateWorksheet(count, parse(query));
    /** Schoolbook column check, independent of the engine's own helper. */
    const regroups = ({ num1, num2, operator }: WorksheetProblem) => {
        const [a, b] = [num1, num2].map(n => String(n).padStart(8, '0').split('').map(Number));
        return a.some((digit, i) => operator === '+' ? digit + b[i] > 9 : digit < b[i]);
    };

    it('holds every invariant for every combination of settings', () => {
        for (const operation of operations) for (const range of ARITHMETIC_RANGES) for (const carry of ['any', 'no', 'yes'] as const)
            for (const table of TIMES_TABLES) for (const remainder of [false, true]) for (const format of ['standard', 'missing'] as const) {
                const raw = { operation, range, carry, table, remainder, format };
                const settings = normalizeArithmetic(raw);
                // Settings that normalize to something else are covered by their normal form.
                if (JSON.stringify(settings) !== JSON.stringify(raw)) continue;
                const problems = MathEngine.generateWorksheet(36, settings);
                const label = JSON.stringify(settings);
                expect(problems.length, label).toBeGreaterThan(0);
                expect(problems.length, label).toBeLessThanOrEqual(36);
                // The scarcest is the table of 2 with remainder: only 3 ÷ 2 … 21 ÷ 2.
                if (range >= 100) expect(problems.length, label).toBeGreaterThanOrEqual(table === 'all' ? 36 : 10);
                expect(new Set(problems.map(problem => problem.id)).size, label).toBe(problems.length);
                for (const problem of problems) {
                    const { num1, num2, operator, answer, remainder: rest } = problem;
                    expect(operation.includes(operator), label).toBe(true);
                    expect(Math.min(num1, num2, answer), label).toBeGreaterThan(0);
                    if (operator === '+') expect(num1 + num2).toBe(answer);
                    if (operator === '-') expect(num1 - num2).toBe(answer);
                    if (operator === '*') expect(num1 * num2).toBe(answer);
                    if (operator === ':') {
                        expect(answer * num2 + rest).toBe(num1);
                        expect(rest > 0, label).toBe(remainder);
                        expect(rest).toBeLessThan(num2);
                    }
                    if (table === 'all') expect(Math.max(num1, num2, answer), label).toBeLessThanOrEqual(range);
                    if (carry !== 'any') expect(regroups(problem), `${label} ${problem.id}`).toBe(carry === 'yes');
                    if (table !== 'all') {
                        const factors = operator === '*' ? [num1, num2] : remainder ? [num2] : [num2, answer];
                        expect(factors.some(factor => table === '1-5' ? factor <= 5 : factor === table), `${label} ${problem.id}`).toBe(true);
                        expect(Math.max(...factors)).toBeLessThanOrEqual(10);
                    }
                    expect(problem.missing === null).toBe(format === 'standard');
                }
            }
    });
    it('balances mixed sheets even when one operation has few exercises', () => {
        for (const query of ['op=addsub&range=100', 'op=muldiv&range=100', 'op=muldiv&range=10000']) {
            const problems = generate(query);
            expect(problems).toHaveLength(36);
            const first = problems.filter(problem => problem.operator === problems[0].operator).length;
            expect(first).toBe(18);
        }
    });
    it('returns whole small spaces instead of looping', () => {
        expect(generate('op=mul&range=10', 100)).toHaveLength(8);
        expect(generate('op=div&table=7', 100)).toHaveLength(18);
        expect(generate('op=mul&table=7', 100)).toHaveLength(19);
    });
    it('round-trips every setting through the URL', () => {
        for (const query of ['op=add&range=100&carry=no', 'op=sub&range=1000&carry=yes&format=missing', 'op=mul&table=7', 'op=mul&table=1-5', 'op=div&range=100&rem=1', 'op=addsub&range=20', 'op=muldiv&range=10000&format=missing']) {
            const params = Object.fromEntries(Object.entries(arithmeticToParams(parse(query))).filter(([, value]) => value !== null));
            expect(new URLSearchParams(params as Record<string, string>).toString()).toBe(query);
        }
    });
    it('falls back safely on invalid or irrelevant parameters', () => {
        expect(parse('')).toEqual(DEFAULT_ARITHMETIC);
        expect(parse('op=constructor&range=NaN&carry=x&table=11&rem=2&format=<b>')).toEqual(DEFAULT_ARITHMETIC);
        expect(parse('op=add&range=100&table=7&rem=1')).toEqual({ ...DEFAULT_ARITHMETIC, range: 100 });
        expect(parse('op=mul&range=100&carry=no')).toEqual({ ...DEFAULT_ARITHMETIC, operation: '*', range: 100 });
        expect(parse('op=add&range=10&carry=no').carry).toBe('any');
        expect(parse('op=div&range=100&rem=1&format=missing').format).toBe('standard');
    });
    it('keeps the behaviour of existing links', () => {
        expect(parse('op=sub&range=20')).toEqual({ ...DEFAULT_ARITHMETIC, operation: '-', range: 20 });
        expect(parse('op=mul')).toEqual({ ...DEFAULT_ARITHMETIC, operation: '*' });
    });
});
