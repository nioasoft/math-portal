import { describe, expect, it } from 'vitest';
import { GRADE_TOPICS, TOPIC_HREFS, TOPIC_ICONS } from '@/lib/curriculum';
import { parseArithmeticParams } from '@/lib/math-engine';
import { mergeSearch } from '@/lib/useWorksheetParams';
import {
    DECIMAL_DIGITS, DECIMAL_OPERATIONS, FRACTION_LEVELS, GEOMETRY_TOPICS, LEVELS, UNIT_TYPES,
    createDecimals, createFractions, createGeometry, createPercentages, createRatios, createSeries, createUnits, gcd,
    parseDecimalParams, parseFractionParams, parseGeometryParams, parsePercentageParams, parseRatioParams, parseSeriesParams, parseUnitParams, parseWordParams,
    type Fraction,
} from '../generators';
import { worksheetNotation } from '../notation';

const ROUNDS = 60;
const unique = (problems: { id: string }[]) => expect(new Set(problems.map(problem => problem.id)).size).toBe(problems.length);

describe('topic generators', () => {
    it('sequences follow their rule, and hide a later term', () => {
        for (const level of LEVELS) for (let i = 0; i < ROUNDS; i++) {
            const problems = createSeries({ level });
            expect(problems).toHaveLength(15);
            unique(problems);
            for (const { sequence, step, hidden } of problems) {
                expect(sequence).toHaveLength(5);
                expect(hidden).toBeGreaterThan(0);
                sequence.forEach((value, index) => {
                    expect(Number.isInteger(value) && value >= 0).toBe(true);
                    if (index === 0) return;
                    const previous = sequence[index - 1];
                    const next = step.operator === '+' ? previous + step.value : step.operator === '-' ? previous - step.value : step.operator === '*' ? previous * step.value : previous / step.value;
                    expect(value).toBe(next);
                });
            }
        }
    });
    it('unit conversions use the right factor', () => {
        const size: Record<string, number> = { mm: 1, cm: 10, m: 1000, km: 1e6, g: 1, kg: 1000, ton: 1e6, seconds: 1, minutes: 60, hours: 3600, days: 86400 };
        for (const type of UNIT_TYPES) for (let i = 0; i < ROUNDS; i++) {
            const problems = createUnits({ type });
            expect(problems).toHaveLength(15);
            unique(problems);
            for (const { value, from, to, answer } of problems) expect(value * size[from]).toBe(answer * size[to]);
        }
    });
    it('fractions are solved exactly, in lowest terms, without zero or negative results', () => {
        const improper = (f: Fraction) => f.whole * f.d + f.n;
        for (const level of FRACTION_LEVELS) for (let i = 0; i < ROUNDS; i++) {
            const problems = createFractions({ level });
            expect(problems).toHaveLength(16);
            unique(problems);
            for (const { f1, f2, op, answer } of problems) {
                const [n1, n2, n] = [improper(f1), f2 ? improper(f2) : 0, improper(answer)];
                expect(n).toBeGreaterThan(0);
                if (op === 'expand') {
                    expect(gcd(f1.n, f1.d)).toBe(1);
                    expect(answer.d).toBeGreaterThan(f1.d);
                } else {
                    expect(gcd(answer.n, answer.d)).toBe(answer.n === 0 ? answer.d : 1);
                    expect(answer.n).toBeLessThan(answer.d);
                }
                if (op === 'expand' || op === 'simplify') expect(n1 * answer.d).toBe(n * f1.d);
                else if (f2) {
                    const [top, bottom] = op === '*' ? [n1 * n2, f1.d * f2.d] : op === ':' ? [n1 * f2.d, f1.d * n2] : [n1 * f2.d + (op === '+' ? 1 : -1) * n2 * f1.d, f1.d * f2.d];
                    expect(top * answer.d).toBe(n * bottom);
                }
                if (level === '1' && f2) expect(f1.d).toBe(f2.d);
                if (level === '1' || level === '2' || level === '3') expect(f1.n).toBeLessThan(f1.d);
            }
        }
    });
    it('geometry sheets are full and stay on their topic', () => {
        for (const topic of GEOMETRY_TOPICS) for (let i = 0; i < ROUNDS; i++) {
            const problems = createGeometry({ topic });
            expect(problems).toHaveLength(12);
            unique(problems);
            expect(problems.every(problem => problem.topic === topic)).toBe(true);
        }
    });
    it('decimals add and subtract exactly with the requested digits', () => {
        for (const op of DECIMAL_OPERATIONS) for (const digits of DECIMAL_DIGITS) for (let i = 0; i < ROUNDS; i++) {
            const problems = createDecimals({ op, digits });
            expect(problems).toHaveLength(18);
            unique(problems);
            for (const problem of problems) {
                const { a, b, answer } = problem;
                expect(answer.hundredths).toBe(problem.op === '+' ? a.hundredths + b.hundredths : a.hundredths - b.hundredths);
                expect(answer.hundredths).toBeGreaterThan(0);
                expect(Math.min(a.hundredths, b.hundredths)).toBeGreaterThan(100);
                if (op !== 'mixed') expect(problem.op).toBe(op === 'add' ? '+' : '-');
                for (const operand of [a, b]) if (operand.digits === 1) expect(operand.hundredths % 10).toBe(0);
                if (digits === 'mixed') expect(a.digits + b.digits).toBe(3);
                else expect([a.digits, b.digits]).toEqual([Number(digits), Number(digits)]);
            }
        }
    });
    it('percentages and ratios are correct at every level', () => {
        for (const level of LEVELS) for (let i = 0; i < ROUNDS; i++) {
            const percentages = createPercentages({ level });
            expect(percentages).toHaveLength(20);
            unique(percentages);
            for (const { percent, total, answer } of percentages) {
                expect(answer * 100).toBeCloseTo(percent * total, 8);
                expect(level === 'medium' ? answer * 2 : answer).toBe(Math.round(level === 'medium' ? answer * 2 : answer));
            }
            const ratios = createRatios({ level });
            expect(ratios).toHaveLength(15);
            unique(ratios);
            for (const { terms: [a, b, c, d], hidden } of ratios) {
                expect(a * d).toBe(b * c);
                expect(a).not.toBe(b);
                expect(hidden).toBeGreaterThanOrEqual(level === 'easy' ? 2 : 0);
            }
        }
    });
});

describe('worksheet links', () => {
    const query = (href: string) => new URLSearchParams(href.split('?')[1]);
    const settings = (id: string) => {
        const [path] = TOPIC_HREFS[id].split('?');
        const params = query(TOPIC_HREFS[id]);
        const parsers: Record<string, (params: URLSearchParams) => object> = {
            '/worksheet/math': parseArithmeticParams, '/word-problems': parseWordParams, '/series': parseSeriesParams, '/units': parseUnitParams,
            '/geometry': parseGeometryParams, '/fractions': parseFractionParams, '/decimals': parseDecimalParams, '/percentage': parsePercentageParams, '/ratio': parseRatioParams,
        };
        return { path, parsed: parsers[path](params) as Record<string, unknown>, params };
    };
    it('every grade topic has an icon and a link whose parameters the generator accepts', () => {
        for (const id of Object.values(GRADE_TOPICS).flat()) {
            expect(TOPIC_ICONS[id], id).toBeDefined();
            const { parsed, params } = settings(id);
            for (const [key, value] of params) {
                const setting = { op: 'operation', rem: 'remainder' }[key] ?? key;
                if (key === 'op') expect(parsed.operation, id).toBe({ add: '+', sub: '-', mul: '*', div: ':', muldiv: '*:' }[value]);
                else expect(String(parsed[setting]), id).toBe(value);
            }
        }
        expect(Object.keys(TOPIC_HREFS).sort()).toEqual(Object.values(GRADE_TOPICS).flat().sort());
    });
    it('topics land on what their card promises', () => {
        expect(settings('add-100').parsed).toMatchObject({ operation: '+', range: 100, carry: 'no' });
        expect(settings('mul-table').parsed).toMatchObject({ operation: '*', table: '1-5' });
        expect(settings('mul-100').parsed).toMatchObject({ operation: '*', range: 100 });
        expect(settings('circle').parsed).toEqual({ topic: 'circle' });
        expect(settings('units-time').parsed).toEqual({ type: 'time' });
        expect(settings('word-adv').parsed).toEqual({ grade: '6' });
    });
    it('accepts the older level names and rejects unknown values', () => {
        expect(parseFractionParams(new URLSearchParams('level=level3'))).toEqual({ level: '3' });
        expect(parseFractionParams(new URLSearchParams('level=9'))).toEqual({ level: '1' });
        expect(parseGeometryParams(new URLSearchParams('topic=cube'))).toEqual({ topic: 'rect' });
        expect(parseWordParams(new URLSearchParams('grade=7'))).toEqual({ grade: '1' });
    });
    it('keeps campaign parameters when settings change', () => {
        expect(mergeSearch('?utm_source=ads&op=add&table=7', { op: 'sub', table: null })).toBe('?utm_source=ads&op=sub');
        expect(mergeSearch('?op=add', { op: null })).toBe('');
    });
});

describe('notation', () => {
    it('follows the locale', () => {
        expect(worksheetNotation('de').number(12345.5)).toBe('12.345,5');
        expect(worksheetNotation('ru').number(1000000)).toBe('1\u00a0000\u00a0000');
        expect(worksheetNotation('he').fixed(1234.5, 2)).toBe('1,234.50');
        expect(worksheetNotation('en').operator(':')).toBe('÷');
        expect(worksheetNotation('de').operator('/')).toBe(':');
        expect(worksheetNotation('ru').operator('*')).toBe('·');
        expect(worksheetNotation('es').percent(25)).toBe('25\u00a0%');
    });
});
