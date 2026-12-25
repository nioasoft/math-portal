import type { ProblemGenerator } from '@/lib/games3d/quiz/types';

/**
 * A two-step word problem. The child sees a story problem that requires two
 * operations (e.g., "add then subtract"). The final answer is always a clean
 * integer in 1..20.
 */
export interface MultiStepProblem {
  /** First number in the story. */
  stepA: number;
  /** First operation. */
  op1: 'add' | 'sub';
  /** Second number in the story. */
  stepB: number;
  /** Second operation (always different from op1). */
  op2: 'add' | 'sub';
  /** Third number; never equal to stepB, which would cancel out and give stepA back. */
  stepC: number;
  /** Index for selecting story elements (name, item). */
  storyIndex: number;
}

/** Names and items available in `wordProblemBar.name{i}` / `item{i}`. */
export const STORY_COUNT = 6;

const apply = (value: number, op: 'add' | 'sub', n: number): number => (op === 'add' ? value + n : value - n);

export function answerOf(p: MultiStepProblem): number {
  return apply(apply(p.stepA, p.op1, p.stepB), p.op2, p.stepC);
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);
}

export function createMultiStepGenerator(): ProblemGenerator<MultiStepProblem> {
  return {
    next(): MultiStepProblem {
      for (;;) {
        const stepA = 5 + Math.floor(Math.random() * 11); // 5..15
        const stepB = 3 + Math.floor(Math.random() * 8);  // 3..10
        const ops: Array<'add' | 'sub'> = ['add', 'sub'];
        const op1 = ops[Math.floor(Math.random() * 2)];
        const op2 = op1 === 'add' ? 'sub' : 'add';
        const stepC = 2 + Math.floor(Math.random() * 8); // 2..9
        const storyIndex = Math.floor(Math.random() * STORY_COUNT);
        const problem: MultiStepProblem = { stepA, op1, stepB, op2, stepC, storyIndex };
        const result = answerOf(problem);
        const inHand = apply(stepA, op1, stepB); // nobody can give away more than they have
        if (stepC !== stepB && inHand >= 1 && result >= 1 && result <= 20) return problem;
      }
    },
    check(problem: MultiStepProblem, answer: unknown): boolean {
      if (!isPositiveInt(answer)) return false;
      return answer === answerOf(problem);
    },
  };
}
