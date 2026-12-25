'use client';

import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { operatorSymbol } from '@/lib/math-notation';
import { seededRandom, type Random } from '@/lib/landing/exercises';
import { factOrder, TIMES_TABLES } from '@/lib/landing/hubs';

type Fact = [number, number];
/** A missed fact returns after this many other questions: soon enough to stick, not immediately. */
const RETRY_AFTER = 3;

function shuffledFacts(table: number | undefined, locale: Locale, random: Random): Fact[] {
    const tables = table ? [table] : [...TIMES_TABLES];
    const facts = tables.flatMap((n) => Array.from({ length: 10 }, (_, k) => factOrder(n, k + 1, locale)));
    for (let i = facts.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [facts[i], facts[j]] = [facts[j], facts[i]];
    }
    return facts;
}

/** Endless on-screen recall practice for one table, or for all of them. */
export function TimesTableQuiz({ table }: { table?: number }) {
    const t = useTranslations('landing.tables');
    const locale = useLocale() as Locale;
    const input = useRef<HTMLInputElement>(null);
    const [queue, setQueue] = useState(() => shuffledFacts(table, locale, seededRandom(table ?? 1)));
    const [value, setValue] = useState('');
    const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [a, b] = queue[0];
    const fact = `${a} ${operatorSymbol('*', locale)} ${b} =`;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (result) {
            const rest = queue.slice(1);
            if (result === 'wrong') rest.splice(RETRY_AFTER, 0, queue[0]);
            setQueue(rest.length > RETRY_AFTER ? rest : [...rest, ...shuffledFacts(table, locale, Math.random)]);
            setResult(null);
            setValue('');
        } else {
            if (!/^\d+$/.test(value.trim())) return;
            const correct = Number(value) === a * b;
            setResult(correct ? 'correct' : 'wrong');
            setScore((s) => ({ correct: s.correct + Number(correct), total: s.total + 1 }));
        }
        input.current?.focus();
    };

    return (
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center gap-3 text-3xl font-black text-slate-900 tabular-nums" dir="ltr">
                <label htmlFor="times-answer">{fact}</label>
                <input ref={input} id="times-answer" inputMode="numeric" autoComplete="off" maxLength={3} value={value} readOnly={result !== null}
                    onChange={(event) => setValue(event.target.value.replace(/\D/g, ''))} aria-describedby="times-result"
                    className="h-14 w-24 rounded-xl border-2 border-slate-300 text-center" />
                <button type="submit" dir="auto" className="min-h-14 rounded-xl bg-orange-700 px-6 text-lg font-bold text-white hover:bg-orange-800">
                    {result ? t('nextQuestion') : t('check')}
                </button>
            </div>
            <p id="times-result" role="status" className={`mt-4 min-h-7 text-lg font-bold ${result === 'correct' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {result === 'correct' && t('correct')}
                {result === 'wrong' && t('wrong', { fact: `\u2066${fact} ${a * b}\u2069` })}
            </p>
            <p className="text-slate-600">{t('score', score)}</p>
        </form>
    );
}
