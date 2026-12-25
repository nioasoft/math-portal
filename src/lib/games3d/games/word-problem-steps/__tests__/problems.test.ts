import { describe, it, expect } from 'vitest';
import { answerOf, createMultiStepGenerator, STORY_COUNT } from '../problems';

describe('word-problem-steps generator', () => {
  it('produces problems with results in 1..20', () => {
    const g = createMultiStepGenerator();
    for (let i = 0; i < 300; i++) {
      const p = g.next();
      expect(p.stepA).toBeGreaterThanOrEqual(5);
      expect(p.stepA).toBeLessThanOrEqual(15);
      expect(p.stepB).toBeGreaterThanOrEqual(3);
      expect(p.stepB).toBeLessThanOrEqual(10);
      expect(['add', 'sub']).toContain(p.op1);
      expect(['add', 'sub']).toContain(p.op2);
      expect(p.op1).not.toBe(p.op2);

      const inHand = p.op1 === 'add' ? p.stepA + p.stepB : p.stepA - p.stepB;
      const result = p.op2 === 'add' ? inHand + p.stepC : inHand - p.stepC;
      expect(inHand).toBeGreaterThanOrEqual(1);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(20);
      expect(p.storyIndex).toBeLessThan(STORY_COUNT);
    }
  });

  it('never cancels out: the answer is not simply the first number', () => {
    const g = createMultiStepGenerator();
    for (let i = 0; i < 300; i++) {
      const p = g.next();
      expect(p.stepC).not.toBe(p.stepB);
      expect(answerOf(p)).not.toBe(p.stepA);
    }
  });

  it('check() accepts correct answers', () => {
    const g = createMultiStepGenerator();
    // 10 + 5 - 3 = 12
    expect(g.check({ stepA: 10, op1: 'add', stepB: 5, op2: 'sub', stepC: 3, storyIndex: 0 }, 12)).toBe(true);
    // 8 - 3 + 6 = 11
    expect(g.check({ stepA: 8, op1: 'sub', stepB: 3, op2: 'add', stepC: 6, storyIndex: 0 }, 11)).toBe(true);
  });

  it('check() rejects wrong answers', () => {
    const g = createMultiStepGenerator();
    expect(g.check({ stepA: 10, op1: 'add', stepB: 5, op2: 'sub', stepC: 3, storyIndex: 0 }, 10)).toBe(false);
    expect(g.check({ stepA: 10, op1: 'add', stepB: 5, op2: 'sub', stepC: 3, storyIndex: 0 }, 13)).toBe(false);
  });

  it('check() rejects wrong types, NaN, null, strings, objects', () => {
    const g = createMultiStepGenerator();
    const p = { stepA: 10, op1: 'add' as const, stepB: 5, op2: 'sub' as const, stepC: 3, storyIndex: 0 };
    expect(g.check(p, '12')).toBe(false);
    expect(g.check(p, NaN)).toBe(false);
    expect(g.check(p, null)).toBe(false);
    expect(g.check(p, undefined)).toBe(false);
    expect(g.check(p, { val: 12 })).toBe(false);
    expect(g.check(p, [12])).toBe(false);
    expect(g.check(p, 12.5)).toBe(false);
    expect(g.check(p, 0)).toBe(false);
    expect(g.check(p, -12)).toBe(false);
  });
});
