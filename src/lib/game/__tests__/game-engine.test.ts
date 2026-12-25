import { describe, it, expect } from 'vitest';
import { GameEngine } from '../game-engine';

function start(topic: 'math' | 'fractions' | 'percentage', mode: 'practice' | 'quiz' = 'practice', duration = 60) {
  const engine = new GameEngine();
  engine.startGame(mode, topic, duration);
  return engine;
}

describe('GameEngine', () => {
  it('never asks the same problem twice in a row, even when the range runs out', () => {
    const engine = start('math');
    let previous = '';
    for (let i = 0; i < 300; i++) {
      const { display } = engine.nextProblem('*', 20).currentProblem!;
      expect(display).not.toBe(previous);
      previous = display;
    }
  });

  it.each(['level1', 'level2', 'level3', 'level4'] as const)('%s uses proper fractions and a positive answer', (level) => {
    const engine = start('fractions');
    for (let i = 0; i < 300; i++) {
      const { fractionProblem, answer } = engine.nextProblem(undefined, undefined, level).currentProblem!;
      for (const f of [fractionProblem!.f1, fractionProblem!.f2]) {
        expect(f.n).toBeGreaterThan(0);
        expect(f.n).toBeLessThan(f.d);
      }
      expect(answer).toBeGreaterThan(0);
    }
  });

  it('accepts an equivalent fraction and no near miss', () => {
    const engine = start('fractions');
    for (let i = 0; i < 200; i++) {
      const { answer } = engine.nextProblem(undefined, undefined, 'level2').currentProblem!;
      expect(engine.checkAnswer((answer * 6) / 6).correct).toBe(true);
      expect(engine.checkAnswer(answer + 0.005).correct).toBe(false);
    }
  });

  it('ends a quiz however many answers are right', () => {
    const engine = start('math', 'quiz', 60);
    let seconds = 0;
    while (engine.getState().isActive && seconds < 1000) {
      engine.addTimeBonus(2);
      engine.tick();
      seconds++;
    }
    expect(seconds).toBe(120);
  });
});
