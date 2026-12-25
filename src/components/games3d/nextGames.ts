import { getGame3DRecord } from '@/lib/game/storage';
import { computeStars } from '@/lib/games3d/kit/rewards';

/**
 * Orders the games offered after a round: ones the child has never finished first,
 * then those with the fewest stars. Ties keep the order the page chose.
 */
export function rankNextGames<T extends { id: string }>(games: readonly T[]): T[] {
  return games
    .map((game) => {
      const record = getGame3DRecord(game.id);
      return { game, rank: record.totalPlays === 0 ? -1 : computeStars(record.bestAccuracy) };
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ game }) => game);
}
