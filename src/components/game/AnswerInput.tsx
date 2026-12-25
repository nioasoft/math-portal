'use client';

import { useState, useRef, useEffect, type KeyboardEvent, type ReactNode } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { getMathNotation } from '@/lib/math-notation';
import { parseAnswer, parseFractionAnswer } from '@/lib/game/parse-answer';
import type { Locale } from '@/i18n/config';

interface AnswerInputProps {
    onSubmit: (answer: number) => void;
    disabled?: boolean;
    autoFocus?: boolean;
    showFractionInput?: boolean;
}

type Field = 'number' | 'whole' | 'numerator' | 'denominator';

const EMPTY: Record<Field, string> = { number: '', whole: '', numerator: '', denominator: '' };

const KEY_CLASS =
    'p-4 text-2xl font-bold bg-slate-700/50 rounded-xl hover:bg-slate-600 active:bg-slate-500 transition disabled:opacity-50';

export default function AnswerInput({ onSubmit, disabled = false, autoFocus = true, showFractionInput = false }: AnswerInputProps) {
    const t = useTranslations('games');
    const locale = useLocale() as Locale;
    const firstField: Field = showFractionInput ? 'whole' : 'number';
    const [values, setValues] = useState(EMPTY);
    const [activeField, setActiveField] = useState<Field>(firstField);
    const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
    const prevDisabledRef = useRef(disabled);

    const answer = showFractionInput
        ? parseFractionAnswer(values.whole, values.numerator, values.denominator)
        : parseAnswer(values.number, locale);

    useEffect(() => {
        if (autoFocus) inputs.current[firstField]?.focus();
    }, [autoFocus, firstField]);

    // Reset when transitioning from disabled to enabled (new problem)
    useEffect(() => {
        const wasDisabled = prevDisabledRef.current;
        prevDisabledRef.current = disabled;
        if (!wasDisabled || disabled) return;
        // Use requestAnimationFrame to avoid synchronous setState in effect
        const frame = requestAnimationFrame(() => {
            setValues(EMPTY);
            inputs.current[firstField]?.focus();
        });
        return () => cancelAnimationFrame(frame);
    }, [disabled, firstField]);

    const handleSubmit = () => {
        if (!disabled && answer !== null) onSubmit(answer);
    };

    /** Edit the box the child last touched, and keep the caret there. */
    const edit = (change: (current: string) => string) => {
        if (disabled) return;
        setValues((prev) => ({ ...prev, [activeField]: change(prev[activeField]) }));
        inputs.current[activeField]?.focus();
    };

    const field = (name: Field, placeholder: string, className: string) => (
        <input
            ref={(node) => { inputs.current[name] = node; }}
            type="text"
            // The keypad below replaces the phone keyboard, which would cover the problem.
            inputMode="none"
            autoComplete="off"
            value={values[name]}
            onChange={(e) => {
                const { value } = e.target;
                setValues((prev) => ({ ...prev, [name]: value }));
            }}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === 'Enter') handleSubmit();
            }}
            onFocus={() => setActiveField(name)}
            disabled={disabled}
            placeholder={placeholder}
            aria-label={placeholder}
            className={`text-center font-bold bg-slate-700/50 border-2 focus:outline-none transition disabled:opacity-50 ${className}`}
            dir="ltr"
        />
    );

    const key = (text: string, className = '') => (
        <button key={text} type="button" onClick={() => edit((v) => v + text)} disabled={disabled} className={`${KEY_CLASS} ${className}`}>
            {text}
        </button>
    );

    const fractionField = (name: Field, label: string, size: string) =>
        field(
            name,
            label,
            `placeholder:text-base md:placeholder:text-lg px-2 ${size} ${
                activeField === name ? 'border-yellow-400 ring-2 ring-yellow-400/50' : 'border-slate-600'
            }`
        );

    let display: ReactNode;
    if (showFractionInput) {
        const partSize = 'w-32 md:w-36 text-xl md:text-2xl py-1.5 md:py-2 rounded-lg';
        display = (
            // A mixed number is written whole part first, in every language.
            <div className="flex items-center justify-center gap-3 mb-4" dir="ltr">
                {fractionField('whole', t('input.whole'), 'w-24 md:w-28 text-2xl md:text-3xl py-2 md:py-3 rounded-xl')}
                <div className="flex flex-col items-center">
                    {fractionField('numerator', t('input.numerator'), partSize)}
                    <div className="w-32 md:w-36 h-0.5 md:h-1 bg-white my-0.5 md:my-1"></div>
                    {fractionField('denominator', t('input.denominator'), partSize)}
                </div>
            </div>
        );
    } else {
        display = (
            <div className="mb-4">
                {field(
                    'number',
                    t('input.placeholder'),
                    'w-full text-4xl py-4 px-6 border-slate-600 rounded-xl focus:border-yellow-400 placeholder:text-slate-300'
                )}
            </div>
        );
    }

    return (
        <div className="w-full max-w-sm mx-auto">
            {display}

            {/* Number pad, phone-style */}
            <div className="grid grid-cols-4 gap-2 mb-4" dir="ltr">
                {['1', '2', '3'].map((num) => key(num))}
                <button
                    type="button"
                    onClick={() => edit((v) => v.slice(0, -1))}
                    disabled={disabled}
                    className={`${KEY_CLASS} flex items-center justify-center`}
                    aria-label={t('input.backspace')}
                >
                    <Delete className="w-6 h-6" aria-hidden="true" />
                </button>

                {['4', '5', '6'].map((num) => key(num))}
                <button
                    type="button"
                    onClick={() => edit(() => '')}
                    disabled={disabled}
                    className={KEY_CLASS}
                    aria-label={t('input.clear')}
                >
                    C
                </button>

                {['7', '8', '9'].map((num) => key(num))}
                {showFractionInput ? key('0') : key(getMathNotation(locale).decimal)}

                {!showFractionInput && key('0')}
                {!showFractionInput && key('−')}
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={disabled || answer === null}
                    className={`${showFractionInput ? 'col-span-4' : 'col-span-2'} p-4 text-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl hover:from-green-600 hover:to-emerald-700 active:from-green-700 active:to-emerald-800 transition disabled:opacity-50 flex items-center justify-center gap-2`}
                >
                    <span>{t('input.check')}</span>
                    <CornerDownLeft className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
