import { describe, it, expect } from 'vitest';
import { withoutRepeats } from '../withoutRepeats';

const cycle = (values: number[]) => {
  let i = 0;
  return { next: () => ({ n: values[i++ % values.length] }), check: (p: { n: number }, a: unknown) => a === p.n };
};

describe('withoutRepeats', () => {
  it('skips a problem that was among the last two', () => {
    const g = withoutRepeats(cycle([1, 1, 2, 1, 2, 3]));
    expect([g.next(), g.next(), g.next()].map((p) => p.n)).toEqual([1, 2, 3]);
  });

  it('still serves a generator that only has one problem', () => {
    const g = withoutRepeats(cycle([7]));
    expect([g.next().n, g.next().n]).toEqual([7, 7]);
  });

  it('grades with the wrapped generator', () => {
    const g = withoutRepeats(cycle([4]));
    expect(g.check({ n: 4 }, 4)).toBe(true);
    expect(g.check({ n: 4 }, 5)).toBe(false);
  });
});
