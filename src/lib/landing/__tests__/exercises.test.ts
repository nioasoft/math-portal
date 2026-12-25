import { describe, expect, it } from 'vitest';
import { createExercises, createTableExercises, seededRandom, UNKNOWN, type Exercise, type Token, type WorksheetSlug } from '../exercises';
import { PER_PAGE, SHEET_PAGES, WORKSHEET_TOPICS } from '../worksheets';

/** Independent evaluator: tokens → JS expression, compared as numbers. */
function source(tokens: Token[]): string {
  return tokens.map((token) => {
    if (token.t === 'num') return `(${token.v})`;
    if (token.t === 'frac') return `((${token.whole ?? 0})+(${token.n})/(${token.d}))`;
    if (token.t === 'op') return token.v === ':' ? '/' : token.v === '%' ? '/100' : token.v;
    if (token.t === 'word' && token.v === 'of') return '*';
    throw new Error(`Cannot evaluate ${JSON.stringify(token)}`);
  }).join('');
}
const evaluate = (tokens: Token[]) => Number(new Function(`return ${source(tokens)}`)());
const nums = (tokens: Token[]) => tokens.flatMap((token) => (token.t === 'num' ? [token.v] : []));

function check({ question, answer }: Exercise) {
  const gap = question.findIndex((token) => token.t === 'blank' || (token.t === 'frac' && token.n === UNKNOWN));
  const remainder = answer.findIndex((token) => token.t === 'word' && token.v === 'remainder');
  const rounding = question.find((token) => token.t === 'word' && token.v !== 'of');
  if (remainder >= 0) {
    const [dividend, divisor] = nums(question);
    const [quotient, rest] = nums(answer);
    expect(quotient * divisor + rest).toBe(dividend);
    expect(rest).toBeGreaterThan(0);
    expect(rest).toBeLessThan(divisor);
  } else if (rounding?.t === 'word') {
    const unit = { toTen: 10, toHundred: 100, toThousand: 1000 }[rounding.v as 'toTen'];
    const [value] = nums(question);
    const [rounded] = nums(answer);
    expect(rounded % unit).toBe(0);
    expect(Math.abs(rounded - value)).toBeLessThanOrEqual(unit / 2);
    if (value % unit === unit / 2) expect(rounded).toBeGreaterThan(value);
  } else if (gap >= 0) {
    const filled = [...question];
    const blank = filled[gap];
    const [value] = answer;
    if (blank.t === 'frac' && value.t === 'num') filled[gap] = { ...blank, n: value.v };
    else filled[gap] = value;
    const sign = filled.findIndex((token) => token.t === 'op' && ['<', '>', '='].includes(token.v));
    const [left, right] = [evaluate(filled.slice(0, sign)), evaluate(filled.slice(sign + 1))];
    const relation = (filled[sign] as Extract<Token, { t: 'op' }>).v;
    if (relation === '=') expect(left).toBeCloseTo(right, 9);
    else expect(relation === '>' ? left > right : left < right).toBe(true);
  } else {
    expect(question.at(-1)).toEqual({ t: 'op', v: '=' });
    // "3/4 = 0.75 = 75%": every form has to match.
    const forms = answer.reduce<Token[][]>((all, token) => {
      if (token.t === 'op' && token.v === '=') all.push([]);
      else all[all.length - 1].push(token);
      return all;
    }, [[]]);
    for (const form of forms) expect(evaluate(question.slice(0, -1))).toBeCloseTo(evaluate(form), 9);
  }
  for (const token of answer) if (token.t === 'frac') {
    expect(token.n).toBeLessThan(token.d);
    for (let f = 2; f <= token.n; f++) expect(token.n % f === 0 && token.d % f === 0).toBe(false);
  }
}

const many = (slug: WorksheetSlug, count = 60) => createExercises(slug, count, seededRandom(7));

describe('landing exercises', () => {
  it.each(WORKSHEET_TOPICS.map((topic) => [topic.slug, topic] as const))('%s: full, distinct, correct sheets', (slug, topic) => {
    const count = PER_PAGE[topic.layout] * SHEET_PAGES;
    for (let seed = 1; seed <= 25; seed++) {
      const exercises = createExercises(slug, count, seededRandom(seed));
      expect(exercises).toHaveLength(count);
      expect(new Set(exercises.map((e) => e.id)).size).toBe(count);
      exercises.forEach(check);
      for (const v of exercises.flatMap((e) => [...nums(e.question), ...nums(e.answer)])) expect(v).toBeGreaterThanOrEqual(0);
    }
  });

  it('is deterministic for a seed', () => {
    expect(createExercises('rounding-numbers', 20, seededRandom(3))).toEqual(createExercises('rounding-numbers', 20, seededRandom(3)));
  });

  it('keeps the promises in the page titles', () => {
    const units = (e: Exercise) => nums(e.question).map((v) => v % 10);
    for (const e of many('addition-within-100-without-regrouping')) expect(units(e)[0] + units(e)[1]).toBeLessThan(10);
    for (const e of many('addition-within-100-with-regrouping')) {
      expect(units(e)[0] + units(e)[1]).toBeGreaterThanOrEqual(10);
      expect(nums(e.answer)[0]).toBeLessThanOrEqual(100);
    }
    for (const e of many('subtraction-within-100-without-regrouping')) expect(units(e)[0]).toBeGreaterThanOrEqual(units(e)[1]);
    for (const e of many('subtraction-within-100-with-regrouping')) expect(units(e)[0]).toBeLessThan(units(e)[1]);
    for (const [slug, max] of [['addition-within-10', 10], ['addition-within-20', 20], ['addition-within-1000', 1000], ['mixed-addition-subtraction-within-100', 100]] as const) {
      for (const e of many(slug, 30)) for (const v of [...nums(e.question), ...nums(e.answer)]) expect(v).toBeLessThanOrEqual(max);
    }
    for (const e of many('adding-fractions-different-denominators')) {
      const d = e.question.flatMap((token) => (token.t === 'frac' ? [token.d] : []));
      expect(d[0]).not.toBe(d[1]);
    }
    for (const e of many('comparing-numbers-within-100')) for (const v of nums(e.question)) expect(v).toBeGreaterThanOrEqual(10);
    for (const e of many('long-division')) expect(nums(e.question)[0]).toBeGreaterThanOrEqual(100);
  });

  it.each([2, 5, 10])('covers the %i times table', (table) => {
    const exercises = createTableExercises(table, 39, seededRandom(1));
    expect(exercises).toHaveLength(39);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(39);
    exercises.forEach(check);
  });
});
