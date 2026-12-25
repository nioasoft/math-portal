import type { ProblemGenerator } from './types';

/** How many of the latest problems must not come up again. */
const REMEMBER = 2;
/** Gives up after this many draws, so a one-problem generator (tangram) still works. */
const MAX_DRAWS = 24;

/**
 * Wraps a generator so the child never gets the problem they have just solved
 * again. Besides feeling broken, a repeat opens already solved in games that keep
 * the last build on screen (clock, angle, number line).
 */
export function withoutRepeats<TProblem>(
  generator: ProblemGenerator<TProblem>
): ProblemGenerator<TProblem> {
  const recent: string[] = [];
  return {
    next(): TProblem {
      let problem = generator.next();
      let key = JSON.stringify(problem);
      for (let draw = 1; draw < MAX_DRAWS && recent.includes(key); draw++) {
        problem = generator.next();
        key = JSON.stringify(problem);
      }
      recent.push(key);
      if (recent.length > REMEMBER) recent.shift();
      return problem;
    },
    check: (problem, answer) => generator.check(problem, answer),
  };
}
