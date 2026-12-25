'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { SheetPage, SheetPreview } from '@/components/worksheet/SheetPage';
import { createTableExercises, seededRandom } from '@/lib/landing/exercises';
import { operatorSymbol } from '@/lib/math-notation';
import { factOrder, multiplicationRhyme } from '@/lib/landing/hubs';
import { ExerciseView } from './ExerciseView';
import { SheetToolbar } from './SheetToolbar';

const PRACTICE_COUNT = 20;
const range = (length: number) => Array.from({ length }, (_, i) => i + 1);

function Chart({ size, blank }: { size: number; blank: boolean }) {
    const symbol = operatorSymbol('*', useLocale() as Locale);
    return (
        <table className="times-chart" dir="ltr" style={{ '--rows': size + 1 } as React.CSSProperties}>
            <thead><tr><th scope="col">{symbol}</th>{range(size).map((n) => <th key={n} scope="col">{n}</th>)}</tr></thead>
            <tbody>
                {range(size).map((row) => (
                    <tr key={row}>
                        <th scope="row">{row}</th>
                        {range(size).map((column) => <td key={column} data-square={row === column}>{blank ? '' : row * column}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** The triangular rhyme chart Chinese schools use instead of a product grid. */
function RhymeChart({ blank }: { blank: boolean }) {
    return (
        <table className="times-chart times-rhymes" style={{ '--rows': 9 } as React.CSSProperties}>
            <tbody>
                {range(9).map((row) => (
                    <tr key={row}>
                        {range(row).map((column) => (
                            <td key={column}>
                                {column}×{row}={!blank && column * row}
                                {!blank && <small>{multiplicationRhyme(column, row)}</small>}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

type View = 'filled' | 'blank' | 'practice';

/** Printable chart (hub page) or fact list plus shuffled practice (single table). */
export function TimesTableSheet({ table, size, title }: { table?: number; size: number; title: string }) {
    const t = useTranslations('landing');
    const locale = useLocale() as Locale;
    const views: View[] = table ? ['filled', 'practice'] : ['filled', 'blank'];
    const [view, setView] = useState<View>('filled');
    const [answers, setAnswers] = useState(false);
    const [exercises, setExercises] = useState(() => (table ? createTableExercises(table, PRACTICE_COUNT, seededRandom(table)) : []));
    const labels: Record<View, string> = { filled: t('tables.filled'), blank: t('tables.blank'), practice: t('tables.practiceSheet') };
    const practising = view === 'practice';

    return (
        <>
            <div role="group" className="mb-4 inline-flex rounded-xl border border-slate-300 bg-white p-1 print:hidden">
                {views.map((option) => (
                    <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}
                        className="min-h-11 rounded-lg px-4 py-2 font-bold text-slate-700 aria-pressed:bg-orange-100 aria-pressed:text-orange-900">
                        {labels[option]}
                    </button>
                ))}
            </div>
            <SheetToolbar
                onRefresh={practising && table ? () => setExercises(createTableExercises(table, PRACTICE_COUNT, Math.random)) : undefined}
                answers={answers} onAnswers={practising ? setAnswers : undefined}
            />
            <SheetPreview>
                {practising ? (answers ? [false, true] : [false]).map((key) => (
                    <SheetPage key={String(key)} title={title} instruction={key ? undefined : t('sheet.solve')} variant="ready worksheet-ready-line" answers={key} page={1} pages={1}>
                        <ol className="worksheet-grid">
                            {exercises.map((exercise, index) => (
                                <li key={exercise.id} className="worksheet-problem">
                                    <span className="worksheet-number" aria-hidden="true">{index + 1}</span>
                                    <ExerciseView exercise={exercise} layout="line" answers={key} />
                                </li>
                            ))}
                        </ol>
                    </SheetPage>
                )) : (
                    <SheetPage title={title} kicker={t('tables.chart')} variant="ready worksheet-ready-chart" personal={view === 'blank'} page={1} pages={1}>
                        {table ? (
                            <ul className="times-facts" data-long={size > 10} dir="ltr">
                                {range(size).map((k) => {
                                    const [a, b] = factOrder(table, k, locale);
                                    return <li key={k}><span>{`${a} ${operatorSymbol('*', locale)} ${b} =`}</span> <b>{a * b}</b></li>;
                                })}
                            </ul>
                        ) : locale === 'zh' ? <RhymeChart blank={view === 'blank'} /> : <Chart size={size} blank={view === 'blank'} />}
                    </SheetPage>
                )}
            </SheetPreview>
        </>
    );
}
