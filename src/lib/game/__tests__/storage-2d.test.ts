import { beforeEach, describe, it, expect } from 'vitest';
import { getHighScore, loadStats, updateHighScore } from '../storage';

describe('2D quiz stats', () => {
  beforeEach(() => localStorage.clear());

  it('does not call a game without points a record', () => {
    expect(updateHighScore('math', 'quiz', 0, 0, 0, 3)).toBe(false);
    expect(getHighScore('math', 'quiz')).toBeNull();
    expect(loadStats().totalWrong).toBe(3);
  });

  it('survives damaged storage', () => {
    for (const raw of ['null', '[]', '{"highScores":{"math-quiz":null}}', '{oops']) {
      localStorage.setItem('math-game-stats', raw);
      expect(getHighScore('math', 'quiz')).toBeNull();
      expect(loadStats().totalCorrect).toBe(0);
    }
  });
});
