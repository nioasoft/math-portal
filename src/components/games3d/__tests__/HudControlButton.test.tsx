import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { HudControlButton } from '../HudControlButton';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const hold = (ms: number) => {
  const button = screen.getByRole('button');
  fireEvent.pointerDown(button);
  act(() => { vi.advanceTimersByTime(ms); });
  fireEvent.pointerUp(button);
  fireEvent.click(button, { detail: 1 });
};

describe('HudControlButton', () => {
  it('counts a short press once', () => {
    const onPress = vi.fn();
    render(<HudControlButton button={{ id: 'value-inc', label: '+', onPress }} />);
    hold(100);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('repeats a held stepper and stops when released', () => {
    const onPress = vi.fn();
    render(<HudControlButton button={{ id: 'ans-dec10', label: '−10', onPress }} />);
    hold(1000);
    const presses = onPress.mock.calls.length;
    expect(presses).toBeGreaterThan(4);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onPress).toHaveBeenCalledTimes(presses);
  });

  it('never repeats Check', () => {
    const onPress = vi.fn();
    render(<HudControlButton button={{ id: 'check', label: 'Check', onPress }} />);
    hold(1000);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
