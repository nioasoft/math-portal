'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SheetPage, SheetPreview } from '@/components/worksheet/SheetPage';
import { createExercises, seededRandom, type Random, type WorksheetSlug } from '@/lib/landing/exercises';
import { PER_PAGE, SHEET_PAGES, type WorksheetTopic } from '@/lib/landing/worksheets';
import { ExerciseView } from './ExerciseView';
import { SheetToolbar } from './SheetToolbar';

const COMPARE = new Set<WorksheetSlug>(['comparing-numbers-within-100', 'comparing-fractions']);
const MISSING = new Set<WorksheetSlug>(['missing-number-within-20', 'equivalent-fractions']);

/** The printable sheet. The first set is seeded, so it is part of the static HTML. */
export function ReadySheet({ slug, layout, title }: { slug: WorksheetSlug; layout: WorksheetTopic['layout']; title: string }) {
    const t = useTranslations('landing');
    const perPage = PER_PAGE[layout];
    const draw = (random: Random) => createExercises(slug, perPage * SHEET_PAGES, random);
    const [exercises, setExercises] = useState(() => draw(seededRandom(slug.length * 7919)));
    const [answers, setAnswers] = useState(false);
    const [pages, setPages] = useState(1);
    const instruction = t(`sheet.${COMPARE.has(slug) ? 'compare' : MISSING.has(slug) ? 'missing' : 'solve'}`);

    return (
        <>
            <SheetToolbar onRefresh={() => setExercises(draw(Math.random))} answers={answers} onAnswers={setAnswers}>
                <label className="inline-flex min-h-11 items-center gap-2 font-bold text-slate-700">
                    {t('page.pageCount')}
                    <select value={pages} onChange={(event) => setPages(Number(event.target.value))} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3">
                        {Array.from({ length: SHEET_PAGES }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                    </select>
                </label>
            </SheetToolbar>
            <SheetPreview>
                {(answers ? [false, true] : [false]).flatMap((key) => Array.from({ length: pages }, (_, page) => (
                    <SheetPage key={`${key}-${page}`} title={title} instruction={key ? undefined : instruction} variant={`ready worksheet-ready-${layout}`} answers={key} page={page + 1} pages={pages}>
                        <ol className="worksheet-grid" start={page * perPage + 1}>
                            {exercises.slice(page * perPage, (page + 1) * perPage).map((exercise, index) => (
                                <li key={exercise.id} className="worksheet-problem">
                                    <span className="worksheet-number" aria-hidden="true">{page * perPage + index + 1}</span>
                                    <ExerciseView exercise={exercise} layout={layout} answers={key} />
                                </li>
                            ))}
                        </ol>
                    </SheetPage>
                )))}
            </SheetPreview>
        </>
    );
}
