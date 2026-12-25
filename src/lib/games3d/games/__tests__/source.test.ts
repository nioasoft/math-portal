import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';

const root = join(__dirname, '..');
const sources = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== '__tests__')
  .flatMap((entry) => {
    const file = readdirSync(join(root, entry.name)).find((name) => name.endsWith('Game.ts'));
    return file ? [[entry.name, readFileSync(join(root, entry.name, file), 'utf8')] as const] : [];
  });

/** Conventions every game follows; each one broke for children when a game did not. */
describe.each(sources)('%s', (_id, source) => {
  it('never submits on lifting the finger, only on Check', () => {
    expect(source).not.toMatch(/on\('dragEnd',\s*(?:confirm|check|submit)/);
  });

  it('does not ask the same problem twice in a row', () => {
    if (/create\w+Generator\(/.test(source)) expect(source).toContain('withoutRepeats(');
  });

  it('has no text in one language only, and no hard-coded currency', () => {
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/[\u0590-\u05ff\u0600-\u06ff₪]/);
  });
});
