import { beforeEach, describe, it, expect } from 'vitest';
import { setGame3DRecord } from '@/lib/game/storage';
import { rankNextGames } from '../nextGames';

describe('rankNextGames', () => {
  beforeEach(() => localStorage.clear());

  it('puts games never played first, then the ones with fewest stars', () => {
    const record = (bestAccuracy: number) => ({ bestScore: 10, bestAccuracy, bestStreak: 1, totalPlays: 1 });
    setGame3DRecord('mastered', record(1));
    setGame3DRecord('weak', record(0.3));
    const order = rankNextGames([{ id: 'mastered' }, { id: 'weak' }, { id: 'new' }, { id: 'new2' }]);
    expect(order.map((g) => g.id)).toEqual(['new', 'new2', 'weak', 'mastered']);
  });
});
