import { describe, expect, it } from 'vitest';
import { generateAlternates } from '../seo';

describe('generateAlternates', () => {
  it('only strips a locale prefix that is a whole path segment', () => {
    // "/decimals" starts with "/de" and used to become "https://www.tirgul.netcimals".
    const { canonical, languages } = generateAlternates('/decimals', 'en');
    expect(canonical).toBe('https://www.tirgul.net/en/decimals');
    expect(languages.he).toBe('https://www.tirgul.net/decimals');
    expect(languages.de).toBe('https://www.tirgul.net/de/decimals');
  });

  it('strips a real prefix, including the bare locale root', () => {
    expect(generateAlternates('/de/fractions', 'de').canonical).toBe('https://www.tirgul.net/de/fractions');
    expect(generateAlternates('/en', 'en').canonical).toBe('https://www.tirgul.net/en');
  });

  it('serves English to unmatched languages', () => {
    expect(generateAlternates('/play', 'he').languages['x-default']).toBe('https://www.tirgul.net/en/play');
    expect(generateAlternates('/play', 'he', ['he']).languages['x-default']).toBe('https://www.tirgul.net/play');
  });
});
