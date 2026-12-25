'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { ControlButton } from '@/lib/games3d/types';

const VARIANT_STYLES = {
  default: 'bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95',
  confirm: 'bg-emerald-600 text-white hover:bg-emerald-500 active:scale-95',
  reset:   'bg-slate-600 text-white border border-white/25 hover:bg-slate-500 active:scale-95',
} as const;

/** −/+ steppers by the id convention games follow (`ones-inc`, `ans-dec10`, `plus-50`). */
const STEPPER_ID = /-(?:inc|dec)\d*$|^(?:plus|minus)-\d+$/;
const HOLD_DELAY_MS = 450;
const HOLD_REPEAT_MS = 110;

/**
 * One HUD button. Steppers repeat while held: reaching 60 from 0 would otherwise
 * take sixty separate taps.
 */
export function HudControlButton({ button }: { button: ControlButton }): React.ReactElement {
  const onPressRef = useRef(button.onPress);
  useEffect(() => {
    onPressRef.current = button.onPress;
  }, [button.onPress]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The click that follows a long hold must not add one more step. */
  const heldRef = useRef(false);

  const stopHold = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);
  useEffect(() => stopHold, [stopHold]);

  const startHold = useCallback(() => {
    stopHold();
    heldRef.current = false;
    const repeat = (): void => {
      heldRef.current = true;
      onPressRef.current();
      timerRef.current = setTimeout(repeat, HOLD_REPEAT_MS);
    };
    timerRef.current = setTimeout(repeat, HOLD_DELAY_MS);
  }, [stopHold]);

  const isStepper = STEPPER_ID.test(button.id) && !button.disabled;

  return (
    <button
      type="button"
      onClick={(e) => {
        // `detail` is 0 for a keyboard press, which never follows a hold.
        const endsHold = heldRef.current && e.detail !== 0;
        heldRef.current = false;
        if (!endsHold) button.onPress();
      }}
      onPointerDown={isStepper ? startHold : undefined}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={isStepper ? (e) => e.preventDefault() : undefined}
      disabled={button.disabled}
      className={`min-h-[44px] min-w-[44px] touch-manipulation select-none rounded-xl px-4 py-2.5 text-base font-bold shadow-lg backdrop-blur transition-transform ${VARIANT_STYLES[button.variant ?? 'default']} ${button.disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
    >
      {button.label}
    </button>
  );
}
