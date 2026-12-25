import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import en from '../../../../messages/en/games.json';
import AnswerInput from '../AnswerInput';
import ProblemDisplay from '../ProblemDisplay';
import ScoreDisplay from '../ScoreDisplay';
import Timer from '../Timer';
import type { GameProblem } from '@/lib/game/game-engine';

const show = (ui: ReactElement, locale = 'en') =>
  render(<NextIntlClientProvider locale={locale} messages={{ games: en }}>{ui}</NextIntlClientProvider>);

const math = (operator: string) =>
  ({ id: 'p', type: 'math', display: '', answer: 0, mathProblem: { id: 'p', num1: 12, num2: 3, operator } }) as unknown as GameProblem;

describe('ProblemDisplay', () => {
  it.each([
    ['en', '*', '×'], ['en', ':', '÷'], ['he', ':', ':'], ['de', '*', '·'], ['de', ':', ':'], ['ru', ':', '÷'],
  ] as const)('%s prints %s as %s', (locale, operator, sign) => {
    const { container } = show(<ProblemDisplay problem={math(operator)} />, locale);
    expect(container.textContent?.replace(/\s/g, '')).toContain(`12${sign}3`);
  });
});

describe('ScoreDisplay', () => {
  it('lays correct/wrong out in the direction of its label', () => {
    show(<ScoreDisplay score={0} streak={0} correctCount={7} wrongCount={2} />);
    expect(screen.getByText('7').parentElement).toHaveClass('flex');
  });
});

describe('AnswerInput', () => {
  it('accepts either decimal sign from a keyboard', () => {
    const onSubmit = vi.fn();
    show(<AnswerInput onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '7,5' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledWith(7.5);
  });

  it("has the locale's decimal sign on the keypad", () => {
    show(<AnswerInput onSubmit={vi.fn()} />, 'de');
    expect(screen.getByRole('button', { name: ',' })).toBeInTheDocument();
  });

  it('does not submit half a fraction', () => {
    show(<AnswerInput onSubmit={vi.fn()} showFractionInput />);
    fireEvent.change(screen.getByLabelText('Numerator'), { target: { value: '3' } });
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Denominator'), { target: { value: '4' } });
    expect(screen.getByRole('button', { name: 'Check' })).toBeEnabled();
  });
});

describe('Timer in a hidden tab', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('waits until the child is back', () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const onTick = vi.fn();
    show(<Timer timeRemaining={60} onTick={onTick} isActive />);
    const turn = (isHidden: boolean, ms: number) =>
      act(() => {
        hidden.mockReturnValue(isHidden);
        document.dispatchEvent(new Event('visibilitychange'));
        vi.advanceTimersByTime(ms);
      });
    turn(false, 2000);
    turn(true, 5000);
    expect(onTick).toHaveBeenCalledTimes(2);
    turn(false, 1000);
    expect(onTick).toHaveBeenCalledTimes(3);
  });
});
