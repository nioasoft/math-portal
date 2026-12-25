import { describe, expect, it } from 'vitest';
import { GRADE_KINDS, WORD_PROBLEM_PLACEHOLDERS, WordProblemEngine, type WordProblemCopy, type WordProblemKind } from '../word-problem-engine';
import { worksheetNotation } from '../../components/worksheet/notation';
import { locales } from '../../i18n/config';
import he from '../../../messages/he/worksheet.json';
import en from '../../../messages/en/worksheet.json';
import ar from '../../../messages/ar/worksheet.json';
import de from '../../../messages/de/worksheet.json';
import es from '../../../messages/es/worksheet.json';
import ru from '../../../messages/ru/worksheet.json';
import zh from '../../../messages/zh/worksheet.json';

const messages = { he, en, ar, de, es, ru, zh };
const kinds = Object.keys(WORD_PROBLEM_PLACEHOLDERS) as WordProblemKind[];
const plain = { number: String, percent: String, operator: String };
/** A template that prints exactly the placeholders, so the test reads what a pupil reads. */
const bare = Object.fromEntries(kinds.map(kind => [kind, [WORD_PROBLEM_PLACEHOLDERS[kind].map(key => `{${key}}`).join('|')]])) as WordProblemCopy;

const solve: Record<WordProblemKind, (...n: number[]) => number> = {
    addition: (a, b) => a + b, subtraction: (a, b) => a - b, multiplication: (a, b) => a * b, division: (a, b) => a / b,
    largeSum: (a, b) => a + b, largeDifference: (a, b) => a - b, largeProduct: (a, b) => a * b, largeQuotient: (a, b) => a / b,
    multiplyAdd: (a, b, c) => a * b + c, multiplySubtract: (a, b, c) => c - a * b, addDivide: (a, b, c) => (a + b) / c,
    fractionOf: (f, a) => f * a, fractionLeft: (f, a) => a - f * a,
    decimalSum: (a, b) => a + b, decimalDifference: (a, b) => a - b, decimalProduct: (a, b) => a * b,
    percentOf: (p, a) => (p / 100) * a, percentDiscount: (p, a) => a - (p / 100) * a,
    ratioShare: (m, n, a) => (a / (m + n)) * m, average: (a, b, c) => (a + b + c) / 3, proportion: (a, b, c) => (a / b) * c,
};
const decimals: WordProblemKind[] = ['decimalSum', 'decimalDifference', 'decimalProduct'];

describe('word problem arithmetic', () => {
    for (const [grade, gradeKinds] of Object.entries(GRADE_KINDS)) for (const kind of gradeKinds) {
        it(`grade ${grade} ${kind}: the answer and the key follow from the printed numbers`, () => {
            for (let i = 0; i < 300; i++) {
                const { question, answer, expression } = WordProblemEngine.generateProblem(Number(grade), kind, bare, plain);
                const values = question.split('|').map(value => value.includes('/') ? Number(value.split('/')[0]) / Number(value.split('/')[1]) : Number(value));
                expect(answer, question).toBeCloseTo(solve[kind](...values), 8);
                expect(answer).toBeGreaterThan(0);
                expect(String(answer).length, `float noise in ${answer}`).toBeLessThanOrEqual(6);
                if (!decimals.includes(kind)) expect(Number.isInteger(answer), `${question} = ${answer}`).toBe(true);
                expect(expression).toMatch(/^[\d.\s+*:()-]+$/);
                expect(eval(expression.replaceAll(':', '/'))).toBeCloseTo(answer, 8);
            }
        });
    }
    it('keeps grade-one sums within 20 and lower grades within 100', () => {
        for (let i = 0; i < 300; i++) {
            expect(WordProblemEngine.generateProblem(1, 'addition', bare, plain).answer).toBeLessThanOrEqual(20);
            expect(WordProblemEngine.generateProblem(3, 'addition', bare, plain).answer).toBeLessThanOrEqual(100);
        }
    });
});

describe('localized word problems', () => {
    for (const locale of locales) {
        const copy: WordProblemCopy = messages[locale].wordProblems.engine;
        it(`${locale}: every template holds exactly the placeholders its calculation supplies`, () => {
            expect(Object.keys(copy).sort()).toEqual([...kinds].sort());
            for (const kind of kinds) {
                expect(copy[kind].length).toBeGreaterThanOrEqual(2);
                for (const template of copy[kind]) {
                    expect([...template.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort(), template).toEqual([...WORD_PROBLEM_PLACEHOLDERS[kind]].sort());
                }
            }
        });
        it(`${locale}: sheets are full, unique and in one language`, () => {
            for (let grade = 1; grade <= 6; grade++) for (let i = 0; i < 20; i++) {
                const sheet = WordProblemEngine.generateSheet(12, grade, copy, worksheetNotation(locale));
                expect(sheet).toHaveLength(12);
                expect(new Set(sheet.map(problem => problem.question)).size).toBe(12);
                expect(new Set(sheet.map(problem => problem.id)).size).toBe(12);
                const text = sheet.map(problem => problem.question).join(' ');
                expect(text).not.toMatch(/[{}]|undefined|NaN/);
                if (locale !== 'he') expect(text).not.toMatch(/[א-ת]/);
            }
        });
    }
    it('uses the notation of the locale', () => {
        expect(WordProblemEngine.generateProblem(4, 'multiplyAdd', de.wordProblems.engine, worksheetNotation('de')).expression).toContain(' · ');
        expect(WordProblemEngine.generateProblem(4, 'multiplyAdd', he.wordProblems.engine, worksheetNotation('he')).expression).toContain(' × ');
        const german = WordProblemEngine.generateProblem(5, 'decimalSum', de.wordProblems.engine, worksheetNotation('de'));
        expect(german.expression).toMatch(/^\d(,\d+)? \+ \d(,\d+)?$/);
        expect(WordProblemEngine.generateProblem(4, 'largeQuotient', en.wordProblems.engine, worksheetNotation('en')).expression).toContain('÷');
        expect(WordProblemEngine.generateProblem(4, 'largeSum', ru.wordProblems.engine, worksheetNotation('ru')).expression).toMatch(/\d\u00a0\d{3} \+/);
        expect(WordProblemEngine.generateProblem(6, 'percentOf', es.wordProblems.engine, worksheetNotation('es')).question).toMatch(/\d\u00a0%/);
    });
});
