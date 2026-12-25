import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { locales } from '@/i18n/config';
import { formatHundredths, formatMoney, isCoin, isolateMath, pointerWorld, wrapCanvasText } from '..';

describe('isolateMath', () => {
  it('isolates an expression inside a right-to-left sentence', () => {
    expect(isolateMath('חסרו: 85 − 19')).toBe('חסרו: \u206685 − 19\u2069');
    expect(isolateMath('פתרו: ? + 4 = 9')).toBe('פתרו: \u2066? + 4 = 9\u2069');
  });

  it('leaves single numbers and plain text alone', () => {
    expect(isolateMath('בנו את המספר 45')).toBe('בנו את המספר 45');
  });
});

describe('formatHundredths', () => {
  it("uses the locale's decimal sign", () => {
    expect(formatHundredths(347, 'he')).toBe('3.47');
    expect(formatHundredths(347, 'de')).toBe('3,47');
    expect(formatHundredths(508, 'en')).toBe('5.08');
  });
});

describe('money', () => {
  const plain = (s: string) => s.replace(/\u00a0/g, ' ');

  it("writes the locale's currency on the side it belongs", () => {
    expect(Object.fromEntries(locales.map((l) => [l, plain(formatMoney(10, l))]))).toEqual({
      he: '₪10', ar: '₪10', en: '$10', de: '10 €', es: '10 €', ru: '10 ₽', zh: '10 元',
    });
  });

  it('knows coins from banknotes', () => {
    expect([1, 2, 5, 10, 20].map((n) => isCoin(n, 'he'))).toEqual([true, true, true, true, false]);
    expect([1, 2, 5].map((n) => isCoin(n, 'de'))).toEqual([true, true, false]);
    expect([1, 2].map((n) => isCoin(n, 'en'))).toEqual([true, false]);
  });
});

describe('wrapCanvasText', () => {
  const measure = (s: string) => s.length;

  it('breaks at spaces', () => {
    expect(wrapCanvasText(measure, 'Maya had 9 pencils.', 10)).toEqual(['Maya had 9', 'pencils.']);
  });

  it('breaks Chinese, which has no spaces, between characters', () => {
    const lines = wrapCanvasText(measure, '小明有九支铅笔', 4);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join('')).toBe('小明有九支铅笔');
  });
});

describe('pointerWorld', () => {
  it('maps the edges of the view to the edges of the visible plane, whatever the shape', () => {
    for (const aspect of [0.5, 1, 2]) {
      const camera = new THREE.PerspectiveCamera(60, aspect);
      camera.position.set(1, 2, 10);
      const half = Math.tan(Math.PI / 6) * 10;
      expect(pointerWorld({ x: 0, y: 0 }, camera, 0).x).toBeCloseTo(1);
      expect(pointerWorld({ x: 1, y: -1 }, camera, 0).x).toBeCloseTo(1 + half * aspect);
      expect(pointerWorld({ x: 1, y: -1 }, camera, 0).y).toBeCloseTo(2 - half);
    }
  });
});
