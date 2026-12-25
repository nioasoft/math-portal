import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { locales } from '@/i18n/config';

const load = (locale: string) => JSON.parse(readFileSync(`messages/${locale}/games3d.json`, 'utf8'));

/** Letters (and Eastern Arabic digits) that can only be a slip in that language. */
const FOREIGN: Record<string, RegExp> = {
  he: /[\u0400-\u04ff\u0600-\u06ff]/,
  ar: /[\u0400-\u04ff\u0590-\u05ff\u0660-\u0669]/,
  ru: /[\u0590-\u06ff]/,
};

describe.each(locales)('games3d messages (%s)', (locale) => {
  const messages = load(locale);

  it('has every loading tip the loading screen can pick', () => {
    expect(messages.loadingTips).toHaveLength(10);
  });

  it('gives every game its own title, since it becomes the page title', () => {
    const titles = Object.values(messages as Record<string, { title?: string }>).flatMap((g) => g?.title ?? []);
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([]);
  });

  it('has no letters from another alphabet', () => {
    expect(JSON.stringify(messages)).not.toMatch(FOREIGN[locale] ?? /[\u0400-\u06ff]/);
  });

  it("pays in the language's own currency", () => {
    const money = JSON.stringify([messages.moneyShop, messages.percentDiscount]);
    expect(money.includes('₪')).toBe(locale === 'he' || locale === 'ar');
  });
});
