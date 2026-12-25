'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { Check, Flame, RotateCcw, Star, Trophy } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { localeConfig } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { trackGameComplete, trackGameStart } from '@/lib/analytics';
import { parseAnswer } from '@/lib/game/parse-answer';
import { answerKind, createChallenge, createDailyChallenge, DAILY_COUNT, DAILY_KEY, dayKey, isCorrect, parseProgress, recordDay, shiftDay, streak, type DailyProgress, type DailyQuestion } from '@/lib/landing/daily';
import { WORKBOOK_GRADES, workbookSlug, type WorkbookGrade } from '@/lib/landing/workbooks';
import { ExerciseView } from './ExerciseView';

const EVENT = 'daily-challenge-saved';
const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-700 px-6 text-lg font-bold text-white hover:bg-orange-800';
const secondary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 font-bold text-slate-800 hover:bg-slate-50';

/** Raw string, so the snapshot is stable between renders. */
const read = () => { try { return localStorage.getItem(DAILY_KEY); } catch { return null; } };
const subscribe = (notify: () => void) => {
    window.addEventListener('storage', notify);
    window.addEventListener(EVENT, notify);
    return () => { window.removeEventListener('storage', notify); window.removeEventListener(EVENT, notify); };
};
function save(progress: DailyProgress) {
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(progress)); } catch { /* private mode: the streak lasts for this visit only */ }
    window.dispatchEvent(new Event(EVENT));
}

interface Round { questions: DailyQuestion[]; daily: boolean; index: number; correct: number; startedAt: number }

const newRound = (daily: boolean, grade: WorkbookGrade): Round => ({
    questions: daily ? createDailyChallenge(dayKey(new Date()), grade) : createChallenge(grade, Math.random),
    daily, index: 0, correct: 0, startedAt: Date.now(),
});
const secondsSince = (startedAt: number) => Math.round((Date.now() - startedAt) / 1000);

export function DailyChallenge({ names }: { names: Record<string, string> }) {
    const t = useTranslations('landing.activities.daily');
    const grades = useTranslations('common.grades');
    const locale = useLocale() as Locale;
    const { dir } = localeConfig[locale];
    const progress = parseProgress(useSyncExternalStore(subscribe, read, () => null));
    /** Empty in the static HTML: the server does not know the visitor's date. */
    const today = useSyncExternalStore(() => () => {}, () => dayKey(new Date()), () => '');
    const [picked, setPicked] = useState<WorkbookGrade | null>(null);
    const grade = picked ?? progress?.grade ?? 1;
    const [round, setRound] = useState<Round | null>(null);
    const [value, setValue] = useState('');
    const [result, setResult] = useState<boolean | null>(null);
    const input = useRef<HTMLInputElement>(null);

    const days = progress?.days ?? {};
    const inARow = today ? streak(days, today) : 0;
    const doneToday = today in days;

    const start = (daily: boolean) => {
        setRound(newRound(daily, grade));
        setValue('');
        setResult(null);
        trackGameStart('daily-challenge', daily ? 'daily' : 'practice');
    };

    const week = today && (
        <ol className="flex gap-2" aria-label={t('week')}>
            {Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6)).map((day) => {
                const label = new Intl.DateTimeFormat(localeConfig[locale].locale.replace('_', '-'), { weekday: 'short' }).format(new Date(`${day}T12:00`));
                return (
                    <li key={day} className="flex flex-col items-center gap-1 text-xs font-bold text-slate-600" aria-current={day === today ? 'date' : undefined}>
                        <span className={`flex size-9 items-center justify-center rounded-full border-2 ${day in days ? 'border-emerald-600 bg-emerald-600 text-white' : day === today ? 'border-orange-600 bg-white' : 'border-slate-300 bg-white'}`}>
                            {day in days && <Check size={18} strokeWidth={3} aria-label={t('doneDay')} />}
                        </span>
                        {label}
                    </li>
                );
            })}
        </ol>
    );

    if (!round) {
        return (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
                <fieldset>
                    <legend className="mb-3 text-lg font-black text-slate-900">{t('chooseGrade')}</legend>
                    <div className="flex flex-wrap gap-2">
                        {WORKBOOK_GRADES.map((id) => (
                            <button key={id} type="button" aria-pressed={grade === id} onClick={() => setPicked(id)}
                                className="min-h-12 rounded-xl border-2 border-slate-300 bg-white px-4 font-bold text-slate-800 hover:border-orange-400 aria-pressed:border-orange-700 aria-pressed:bg-orange-50 aria-pressed:text-orange-900">
                                {grades(`grade${id}`)}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
                    <button type="button" onClick={() => start(!doneToday)} className={`${primary} min-h-14 px-8 text-xl`}>{doneToday ? t('practiceMore') : t('start')}</button>
                    {week}
                </div>
                <p className="mt-5 min-h-7 font-bold text-slate-700" role="status">
                    {inARow > 0 && <span className="inline-flex items-center gap-1.5 text-orange-800"><Flame size={20} aria-hidden="true" />{t('streak', { count: inARow })}</span>}
                    {doneToday && <span className="ms-3">{t('tomorrow')}</span>}
                </p>
            </div>
        );
    }

    if (round.index === round.questions.length) {
        const { correct } = round;
        const stars = correct === DAILY_COUNT ? 3 : correct >= DAILY_COUNT * 0.6 ? 2 : 1;
        return (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center sm:p-10">
                <div className="flex justify-center gap-2" aria-hidden="true">{[1, 2, 3].map((n) => <Star key={n} size={48} className={n <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'} />)}</div>
                <h2 className="mt-4 text-3xl font-black text-slate-900" role="status">{t('result', { correct, total: DAILY_COUNT })}</h2>
                <p className="mt-2 text-lg text-slate-700">{t(stars === 3 ? 'perfect' : stars === 2 ? 'good' : 'keepGoing')}</p>
                {round.daily && (
                    <>
                        <p className="mt-4 inline-flex items-center gap-2 text-xl font-black text-orange-800"><Flame size={24} aria-hidden="true" />{t('streak', { count: inARow })}</p>
                        {progress && progress.best > 1 && <p className="mt-1 inline-flex w-full items-center justify-center gap-1.5 text-slate-600"><Trophy size={16} aria-hidden="true" />{t('best', { count: progress.best })}</p>}
                        <div className="mt-5 flex justify-center">{week}</div>
                        <p className="mt-4 font-bold text-slate-700">{t('tomorrow')}</p>
                    </>
                )}
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => start(false)} className={primary}><RotateCcw size={20} aria-hidden="true" />{t('practiceMore')}</button>
                    <Link href={`/play/grade/${grade}`} data-discovery-source="daily" data-discovery-target={`games-grade-${grade}`} className={secondary}>{t('play')}</Link>
                    <Link href={`/workbook/${workbookSlug(grade)}`} data-discovery-source="daily" data-discovery-target={`workbook-grade-${grade}`} className={secondary}>{t('workbook')}</Link>
                </div>
            </div>
        );
    }

    const { slug, exercise } = round.questions[round.index];
    const compare = answerKind(exercise) === 'compare';
    const answer = (typed: string) => {
        if (result !== null || (!compare && parseAnswer(typed, locale) === null)) return;
        const right = isCorrect(exercise, typed, locale);
        setValue(typed);
        setResult(right);
        setRound({ ...round, correct: round.correct + Number(right) });
    };
    const next = () => {
        const index = round.index + 1;
        if (index === round.questions.length) {
            if (round.daily) save(recordDay({ days, best: progress?.best ?? 0, grade }, dayKey(new Date()), round.correct));
            trackGameComplete({ gameId: 'daily-challenge', mode: round.daily ? 'daily' : 'practice', score: round.correct, accuracy: round.correct / DAILY_COUNT, durationSec: secondsSince(round.startedAt) });
        }
        setRound({ ...round, index });
        setValue('');
        setResult(null);
        input.current?.focus();
    };

    return (
        <form className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8" onSubmit={(event) => { event.preventDefault(); if (result === null) answer(value); else next(); }}>
            <div className="flex items-center justify-between gap-4 text-sm font-bold text-slate-600">
                <span>{t('question', { n: round.index + 1, total: DAILY_COUNT })}</span><span>{names[slug]}</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-orange-600 transition-[width]" style={{ width: `${(round.index / DAILY_COUNT) * 100}%` }} /></div>
            <div id="daily-question" className="daily-question"><ExerciseView exercise={exercise} layout="line" answers={result !== null} /></div>
            {compare ? (
                <div role="group" aria-labelledby="daily-question" className="flex justify-center gap-3" dir="ltr">
                    {(['<', '=', '>'] as const).map((sign) => (
                        <button key={sign} type="button" disabled={result !== null} aria-pressed={value === sign} onClick={() => answer(sign)}
                            className="size-16 rounded-2xl border-2 border-slate-300 bg-white text-3xl font-black text-slate-900 hover:border-orange-400 disabled:opacity-60 aria-pressed:border-orange-700 aria-pressed:bg-orange-50 aria-pressed:opacity-100">{sign}</button>
                    ))}
                </div>
            ) : (
                <label className="mx-auto flex w-fit items-center gap-3 font-bold text-slate-700">{t('answer')}
                    <input ref={input} autoFocus dir="ltr" inputMode="decimal" autoComplete="off" maxLength={9} value={value} readOnly={result !== null} onChange={(event) => setValue(event.target.value.replace(/[^\d.,\s]/g, ''))}
                        className="h-16 w-36 rounded-2xl border-2 border-slate-300 text-center text-3xl font-black text-slate-900 focus:border-orange-600 focus:outline-none" />
                </label>
            )}
            <p role="status" dir={dir} className={`mt-5 min-h-8 text-center text-xl font-black ${result ? 'text-emerald-700' : 'text-rose-700'}`}>{result === null ? '' : t(result ? 'correct' : 'wrong')}</p>
            <div className="mt-3 flex justify-center">
                {(result !== null || !compare) && <button type="submit" autoFocus={compare} className={`${primary} min-w-44`}>{result === null ? t('check') : round.index + 1 === DAILY_COUNT ? t('finish') : t('next')}</button>}
            </div>
        </form>
    );
}
