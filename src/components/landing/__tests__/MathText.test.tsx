import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MathText } from '../MathText';

const isolated = (text: string) => {
    const { container } = render(<p><MathText>{text}</MathText></p>);
    expect(container.textContent).toBe(text);
    return [...container.querySelectorAll('bdi')].map((node) => node.textContent);
};

describe('MathText', () => {
    it('isolates whole equations and leaves the sentence alone', () => {
        expect(isolated('מחשבים 52 − 27 = 25. אחר כך 8 : 2 = 4, וזהו.')).toEqual(['52 − 27 = 25', '8 : 2 = 4']);
        expect(isolated('سنجمع (3 + 4) × 2 = 14 ثم ننتقل')).toEqual(['(3 + 4) × 2 = 14']);
        expect(isolated('כופלים ב-5: 7 × 5 = 35.')).toEqual(['7 × 5 = 35']);
        expect(isolated('1/4 + 2/4 = ?')).toEqual(['1/4 + 2/4 = ?']);
        expect(isolated('3/4 = 0.75 = 75%.')).toEqual(['3/4 = 0.75 = 75%']);
    });
    it('ignores plain numbers, fractions and times', () => {
        expect(isolated('בכיתה ב יש 24 ילדים, 3/4 מהם בני 8, ו-20 תרגילים.')).toEqual([]);
    });
});
