'use client';

import { useEffect, useState, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { formatNumber } from '@/lib/math-notation';
import type { Locale } from '@/i18n/config';

interface FeedbackProps {
    correct: boolean | null;
    /** A number is written in the locale's notation; pass text for anything else, e.g. a fraction. */
    correctAnswer?: number | string;
    onComplete?: () => void;
}

const REVEAL_MS_CORRECT = 1200;
// A wrong answer also shows the correct value — that needs time to be read.
const REVEAL_MS_WRONG = 2800;

export default function Feedback({ correct, correctAnswer, onComplete }: FeedbackProps) {
    const t = useTranslations('games');
    const locale = useLocale() as Locale;
    const answerText = typeof correctAnswer === 'number' ? formatNumber(correctAnswer, locale) : correctAnswer;
    const [show, setShow] = useState(false);
    const [animating, setAnimating] = useState(false);
    const prevCorrectRef = useRef<boolean | null>(null);

    useEffect(() => {
        const prevCorrect = prevCorrectRef.current;
        prevCorrectRef.current = correct;

        const frames: number[] = [];
        const nextFrame = (fn: () => void) => {
            frames.push(requestAnimationFrame(fn));
        };
        let timer: ReturnType<typeof setTimeout> | undefined;
        const cleanup = () => {
            frames.forEach((id) => cancelAnimationFrame(id));
            if (timer !== undefined) clearTimeout(timer);
        };

        // Only trigger when correct changes from null to a value
        if (prevCorrect === null && correct !== null) {
            // Use requestAnimationFrame to batch state updates
            nextFrame(() => {
                setShow(true);
                setAnimating(true);
            });

            timer = setTimeout(() => {
                setShow(false);
                setAnimating(false);
                onComplete?.();
            }, correct ? REVEAL_MS_CORRECT : REVEAL_MS_WRONG);
        } else if (correct === null && prevCorrect !== null) {
            // Reset when correct goes back to null
            nextFrame(() => {
                setShow(false);
                setAnimating(false);
            });
        }

        return cleanup;
    }, [correct, onComplete]);

    const visible = show && correct !== null;
    let message = '';
    if (visible) {
        message = correct
            ? t('feedback.correct')
            : [t('feedback.incorrect'), answerText && `${t('feedback.theAnswer')} ${answerText}`].filter(Boolean).join('. ');
    }

    // The live region stays mounted: screen readers skip one that appears with its text.
    return (
        <>
            <div className="sr-only" role="status" aria-live="polite">{message}</div>
            {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none" aria-hidden="true">
            <div
                className={`
                    transform transition-all duration-300
                    ${animating ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}
                    ${correct ? 'animate-bounce-in' : 'animate-shake'}
                `}
            >
                {correct ? (
                    <div className="flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-green-500/50">
                            <Check className="w-16 h-16 text-white" strokeWidth={3} />
                        </div>
                        <span className="mt-4 text-3xl font-bold text-green-400">{t('feedback.correct')}</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-400 to-rose-600 flex items-center justify-center shadow-2xl shadow-red-500/50">
                            <X className="w-16 h-16 text-white" strokeWidth={3} />
                        </div>
                        <span className="mt-4 text-3xl font-bold text-red-400">{t('feedback.incorrect')}</span>
                        {answerText !== undefined && (
                            <span className="mt-2 text-xl text-slate-200">
                                {t('feedback.theAnswer')} <bdi dir="ltr" className="text-white font-bold">{answerText}</bdi>
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
            )}
        </>
    );
}
