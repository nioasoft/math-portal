import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../games');
const copy: Record<string, unknown> = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../../messages/en/games3d.json'), 'utf8'));
/** Blocks of single games; shared ones such as `controls` are always sent. */
const gameBlocks = new Set(Object.keys(copy).filter((key) => typeof copy[key] === 'object' && copy[key] !== null && 'seo' in copy[key]));

// The game page sends the browser one copy block. A game that reads another
// game's block without declaring it shows raw keys such as "games3d.x.name1".
describe('copy borrowed from another game', () => {
  const folders = fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  it.each(folders.map((entry) => entry.name))('%s declares what it reads', (folder) => {
    const source = fs.readdirSync(path.join(root, folder)).filter((file) => file.endsWith('.ts'))
      .map((file) => fs.readFileSync(path.join(root, folder, file), 'utf8')).join('\n');
    const allowed = new Set([...source.matchAll(/'games3d\.(\w+)'/g)].map((match) => match[1]));
    const read = [...source.matchAll(/\bt\(\s*['`](\w+)\./g)].map((match) => match[1]);
    expect(read.filter((block) => gameBlocks.has(block) && !allowed.has(block))).toEqual([]);
  });
});
