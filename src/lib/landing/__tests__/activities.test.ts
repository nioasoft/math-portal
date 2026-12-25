import { describe, expect, it } from 'vitest';
import { answerKind, createDailyChallenge, DAILY_COUNT, dayKey, isCorrect, parseProgress, recordDay, shiftDay, streak } from '../daily';
import { seededRandom } from '../exercises';
import { COLORS, countSudokuSolutions, createBingo, createColorSheet, createMagicSquare, createPyramid, createSudoku, DIFFICULTIES, magicSolvable, PICTURES, pyramidSolvable } from '../printables';
import { ANSWER_ROWS_PER_PAGE, paginateAnswers, WORKBOOK_GRADES, WORKBOOK_TOPICS } from '../workbooks';

const seeds = Array.from({ length: 40 }, (_, i) => seededRandom(i + 1));
const matches = (given: (number | null)[][], solution: number[][]) =>
  given.every((row, y) => row.every((value, x) => value === null || value === solution[y][x]));

describe('printable puzzles', () => {
  it('pyramids add up and can be solved without guessing', () => {
    for (const r of seeds) for (const difficulty of DIFFICULTIES) {
      const { given, solution } = createPyramid(r, difficulty);
      expect(pyramidSolvable(given) && matches(given, solution)).toBe(true);
      expect(given.flat()).toContain(null);
      for (let y = 0; y < solution.length - 1; y++) solution[y].forEach((value, x) => expect(value).toBe(solution[y + 1][x] + solution[y + 1][x + 1]));
    }
  });

  it('magic squares have equal lines and can be solved without guessing', () => {
    for (const r of seeds) for (const difficulty of DIFFICULTIES) {
      const { given, solution: s, sum } = createMagicSquare(r, difficulty);
      const lines = [...s, ...[0, 1, 2].map((x) => s.map((row) => row[x])), [s[0][0], s[1][1], s[2][2]], [s[0][2], s[1][1], s[2][0]]];
      for (const line of lines) expect(line.reduce((a, b) => a + b)).toBe(sum);
      expect(new Set(s.flat()).size).toBe(9);
      expect(magicSolvable(given) && matches(given, s)).toBe(true);
    }
  });

  it('every sudoku has exactly one solution', () => {
    for (const r of seeds.slice(0, 12)) for (const size of [4, 6, 9] as const) {
      const { given, solution } = createSudoku(r, size);
      expect(countSudokuSolutions(solution)).toBe(1);
      expect(countSudokuSolutions(given)).toBe(1);
      expect(matches(given, solution)).toBe(true);
      expect(given.flat().filter((value) => value === null).length).toBeGreaterThan((size * size) / 2 - 1);
      for (const row of solution) expect(new Set(row).size).toBe(size);
    }
  });

  it('colour sheets draw the picture: each result belongs to one colour', () => {
    for (const rows of Object.values(PICTURES)) {
      expect(rows).toHaveLength(11);
      for (const row of rows) expect(row).toMatch(new RegExp(`^[${Object.keys(COLORS).join('')}]{12}$`));
    }
    for (const r of seeds) for (const operation of ['+', '-', '*'] as const) {
      const { cells, key } = createColorSheet(r, operation);
      const values = key.flatMap((entry) => entry.values);
      expect(new Set(values).size).toBe(values.length);
      for (const entry of key) expect(entry.values.length).toBeGreaterThan(1);
      for (const { a, b, color } of cells.flat()) {
        const result = operation === '+' ? a + b : operation === '-' ? a - b : a * b;
        expect(key.find((entry) => entry.values.includes(result))?.color).toBe(color);
      }
    }
  });

  it('bingo cards only hold numbers that will be called, once each', () => {
    for (const max of [5, 10]) {
      const { cards, calls } = createBingo(seeds[0], max, 8);
      const products = calls.map((call) => call.product);
      expect(new Set(products).size).toBe(products.length);
      for (const call of calls) expect(call.a * call.b).toBe(call.product);
      for (const card of cards) {
        expect(new Set(card).size).toBe(16);
        for (const value of card) expect(products).toContain(value);
      }
    }
  });
});

describe('daily challenge', () => {
  it('gives every grade a full set of typeable questions, the same all day', () => {
    for (const grade of WORKBOOK_GRADES) for (let i = 0; i < 20; i++) {
      const day = shiftDay('2026-12-20', i);
      const questions = createDailyChallenge(day, grade);
      expect(questions).toHaveLength(DAILY_COUNT);
      expect(new Set(questions.map((q) => q.exercise.id)).size).toBe(DAILY_COUNT);
      expect(questions.every((q) => answerKind(q.exercise))).toBe(true);
      expect(questions.some((q) => WORKBOOK_TOPICS[grade].includes(q.slug))).toBe(true);
      expect(createDailyChallenge(day, grade)).toEqual(questions);
    }
  });

  it('accepts either decimal sign', () => {
    const exercise = { id: 'x', question: [], answer: [{ t: 'num' as const, v: 7.5 }] };
    expect(isCorrect(exercise, '7,5', 'en') && isCorrect(exercise, '7.5', 'de')).toBe(true);
    expect(isCorrect(exercise, '7', 'en') || isCorrect(exercise, '', 'en')).toBe(false);
  });

  it('counts days in a row across months and survives damaged storage', () => {
    const today = dayKey(new Date(2027, 0, 1));
    expect(shiftDay(today, -1)).toBe('2026-12-31');
    const days = { '2026-12-31': 5, '2026-12-30': 8, '2026-12-28': 3 };
    expect(streak(days, today)).toBe(2);
    const next = recordDay({ grade: 2, days, best: 1 }, today, 6);
    expect(streak(next.days, today)).toBe(3);
    expect(next.best).toBe(3);
    expect(recordDay(next, today, 2).days[today]).toBe(6);
    expect(parseProgress('{"grade":9}')).toBeNull();
    expect(parseProgress('oops')).toBeNull();
    expect(parseProgress(JSON.stringify(next))).toEqual(next);
  });
});

describe('answer key pages', () => {
  it('keeps every block whole and in order, and never overfills a page', () => {
    const blocks = [5.5, 5.5, 5.5, 5.5, 5.5, 5.5, 14, 14, 3.5].map((rows, id) => ({ id, rows }));
    const pages = paginateAnswers(blocks);
    expect(pages.flat()).toEqual(blocks);
    expect(pages.length).toBe(3);
    for (const page of pages) expect(page.reduce((sum, { rows }) => sum + rows, 0)).toBeLessThanOrEqual(ANSWER_ROWS_PER_PAGE);
  });
});
