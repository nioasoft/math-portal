import { describe, it, expect } from 'vitest';
import { parseAnswer, parseFractionAnswer } from '../parse-answer';

describe('parseAnswer', () => {
  it('reads both decimal signs in every language', () => {
    for (const locale of ['he', 'en', 'de', 'ru'] as const) {
      expect(parseAnswer('7,5', locale)).toBe(7.5);
      expect(parseAnswer('7.5', locale)).toBe(7.5);
    }
  });

  it('rejects anything that is not one number', () => {
    for (const text of ['', '-', '.', '3-2', '12abc', '1.2.3']) expect(parseAnswer(text, 'en')).toBeNull();
  });
});

describe('parseFractionAnswer', () => {
  it('reads whole numbers, fractions and mixed numbers', () => {
    expect(parseFractionAnswer('2', '', '')).toBe(2);
    expect(parseFractionAnswer('', '3', '4')).toBe(0.75);
    expect(parseFractionAnswer('1', '1', '2')).toBe(1.5);
  });

  it('waits for the other half of a fraction and refuses a zero denominator', () => {
    expect(parseFractionAnswer('', '3', '')).toBeNull();
    expect(parseFractionAnswer('1', '', '4')).toBeNull();
    expect(parseFractionAnswer('', '3', '0')).toBeNull();
    expect(parseFractionAnswer('', '', '')).toBeNull();
  });
});
