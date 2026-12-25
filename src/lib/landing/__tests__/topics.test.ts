import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GAME_IDS } from '@/lib/games3d/games/loaders';
import { multiplicationRhyme, PLAY_TOPICS, PLAY_TOPIC_WORKSHEETS } from '../hubs';
import { WORKSHEET_SLUGS, WORKSHEET_TOPICS } from '../worksheets';

describe('landing topics', () => {
  it('only links to games, guides and worksheets that exist', () => {
    const games = new Set<string>(GAME_IDS);
    const guides = new Set(fs.readdirSync('content/help/he').map((file) => JSON.parse(fs.readFileSync(`content/help/he/${file}`, 'utf8')).slug));
    for (const topic of WORKSHEET_TOPICS) {
      for (const game of topic.games) expect(games, `${topic.slug} → ${game}`).toContain(game);
      expect(guides, topic.slug).toContain(topic.help);
    }
    for (const list of Object.values(PLAY_TOPICS)) for (const game of list) expect(games).toContain(game);
    for (const list of Object.values(PLAY_TOPIC_WORKSHEETS)) for (const slug of list) expect(WORKSHEET_SLUGS).toContain(slug);
    expect(new Set(WORKSHEET_SLUGS).size).toBe(WORKSHEET_SLUGS.length);
    expect(WORKSHEET_SLUGS).not.toContain('math');
  });

  it('spells the nine-nine rhymes the way they are recited', () => {
    expect([[1, 1], [2, 3], [5, 2], [2, 6], [3, 5], [4, 5], [7, 3], [9, 9]].map(([a, b]) => multiplicationRhyme(a, b)))
      .toEqual(['一一得一', '二三得六', '二五一十', '二六十二', '三五十五', '四五二十', '三七二十一', '九九八十一']);
  });
});
