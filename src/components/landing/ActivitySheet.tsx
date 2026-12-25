'use client';

import { useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { SheetPage, SheetPreview } from '@/components/worksheet/SheetPage';
import { seededRandom, type Random } from '@/lib/landing/exercises';
import { factOrder, TIMES_TABLES } from '@/lib/landing/hubs';
import { createBingo, DIFFICULTIES, type ColorOperation, type Difficulty, type PrintableSlug, type SudokuSize } from '@/lib/landing/printables';
import type { PuzzlePage } from '@/lib/landing/workbooks';
import { operatorSymbol } from '@/lib/math-notation';
import { CERTIFICATE_REASONS, CertificatePage, type CertificateReason } from './CertificatePage';
import { drawPuzzle, PuzzleView } from './Puzzles';
import { SheetToolbar } from './SheetToolbar';

const SEED = 20260;
const field = 'min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal';

function Select<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
    return (
        <label className="inline-flex min-h-11 items-center gap-2 font-bold text-slate-700">
            {label}
            <select value={value} onChange={(event) => onChange(options[event.target.selectedIndex][0])} className={field}>
                {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
            </select>
        </label>
    );
}

/** Puzzles share one shape: draw a page from the options, then repeat it as an answer key. */
function PuzzleSheet<T extends string | number>({ title, label, options, initial, page }: {
    title: string;
    label: string;
    options: readonly (readonly [T, string])[];
    initial: T;
    page: (option: T) => PuzzlePage;
}) {
    const t = useTranslations('landing.activities.puzzles');
    const [option, setOption] = useState(initial);
    const [data, setData] = useState(() => drawPuzzle(page(initial), seededRandom(SEED)));
    const [answers, setAnswers] = useState(false);
    const draw = (next: T) => setData(drawPuzzle(page(next), Math.random));
    return (
        <>
            <SheetToolbar onRefresh={() => draw(option)} answers={answers} onAnswers={setAnswers}>
                <Select label={label} value={option} options={options} onChange={(next) => { setOption(next); draw(next); }} />
            </SheetToolbar>
            <SheetPreview>
                {(answers ? [false, true] : [false]).map((key) => (
                    <SheetPage key={String(key)} title={title} instruction={key ? undefined : t(data.kind)} variant="puzzle" answers={key} page={1} pages={1}>
                        <PuzzleView data={data} answers={key} />
                    </SheetPage>
                ))}
            </SheetPreview>
        </>
    );
}

const CARDS_PER_PAGE = 4;

function BingoSheet({ title }: { title: string }) {
    const t = useTranslations('landing.activities.bingo');
    const symbol = operatorSymbol('*', useLocale() as Locale);
    const [max, setMax] = useState(10);
    const [count, setCount] = useState(4);
    const draw = (random: Random, m: number, c: number) => createBingo(random, m, c);
    const [game, setGame] = useState(() => draw(seededRandom(SEED), 10, 4));
    const cardPages = count / CARDS_PER_PAGE;
    const pages = cardPages + 1;
    return (
        <>
            <SheetToolbar onRefresh={() => setGame(draw(Math.random, max, count))}>
                <Select label={t('range')} value={max} options={[[5, '2–5'], [10, '2–10']]} onChange={(next) => { setMax(next); setGame(draw(Math.random, next, count)); }} />
                <Select label={t('cards')} value={count} options={[4, 8, 12, 16, 24, 32].map((n) => [n, String(n)] as const)} onChange={(next) => { setCount(next); setGame(draw(Math.random, max, next)); }} />
            </SheetToolbar>
            <SheetPreview>
                {Array.from({ length: cardPages }, (_, page) => (
                    <SheetPage key={page} title={title} instruction={t('cardHint')} variant="puzzle" personal={false} page={page + 1} pages={pages}>
                        <div className="puzzle-grid bingo-cards">
                            {game.cards.slice(page * CARDS_PER_PAGE, (page + 1) * CARDS_PER_PAGE).map((card, index) => (
                                <div key={index} className="bingo-card" dir="ltr">{card.map((value) => <span key={value}>{value}</span>)}</div>
                            ))}
                        </div>
                    </SheetPage>
                ))}
                <SheetPage title={t('calls')} instruction={t('callsHint')} variant="puzzle" personal={false} page={pages} pages={pages}>
                    <div className="bingo-calls" dir="ltr">
                        {game.calls.map(({ a, b, product }) => <span key={product}>{a} {symbol} {b}<small>= {product}</small></span>)}
                    </div>
                </SheetPage>
            </SheetPreview>
        </>
    );
}

function FlashCards({ title }: { title: string }) {
    const t = useTranslations('landing.activities.flash');
    const locale = useLocale() as Locale;
    const [table, setTable] = useState(7);
    const facts = Array.from({ length: 10 }, (_, i) => factOrder(table, i + 1, locale));
    // The back is printed mirrored, so a sheet turned on its long edge puts each answer behind its question.
    const backs = facts.map((_, i) => facts[i % 2 ? i - 1 : i + 1]);
    const symbol = operatorSymbol('*', locale);
    return (
        <>
            <SheetToolbar><Select label={t('table')} value={table} options={TIMES_TABLES.map((n) => [n, String(n)] as const)} onChange={setTable} /></SheetToolbar>
            <SheetPreview>
                {[false, true].map((back) => (
                    <SheetPage key={String(back)} title={title} kicker={t(back ? 'back' : 'front')} instruction={t(back ? 'backHint' : 'frontHint')} variant="puzzle" personal={false} page={back ? 2 : 1} pages={2}>
                        <div className="flash-cards" dir="ltr">
                            {(back ? backs : facts).map(([a, b]) => <div key={`${a}-${b}`}>{back ? a * b : `${a} ${symbol} ${b}`}</div>)}
                        </div>
                    </SheetPage>
                ))}
            </SheetPreview>
        </>
    );
}

function CertificateSheet() {
    const t = useTranslations('landing.activities.certificate');
    const [name, setName] = useState('');
    const [reason, setReason] = useState<CertificateReason>('effort');
    return (
        <>
            <SheetToolbar>
                <label className="inline-flex min-h-11 items-center gap-2 font-bold text-slate-700">
                    {t('name')}<input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} className={`${field} w-44`} />
                </label>
                <Select label={t('for')} value={reason} options={CERTIFICATE_REASONS.map((id) => [id, t(`options.${id}`)] as const)} onChange={setReason} />
            </SheetToolbar>
            <SheetPreview><CertificatePage name={name} reason={reason} /></SheetPreview>
        </>
    );
}

export function ActivitySheet({ slug, title }: { slug: PrintableSlug; title: string }): ReactNode {
    const t = useTranslations('landing.activities');
    const levels = DIFFICULTIES.map((level) => [level, t(`levels.${level}`)] as const);
    switch (slug) {
        case 'color-by-answer':
            return <PuzzleSheet<ColorOperation> title={title} label={t('operation')} initial="+" page={(operation) => ({ kind: 'color', operation })}
                options={[['+', t('operations.add')], ['-', t('operations.sub')], ['*', t('operations.mul')]]} />;
        case 'number-pyramids':
            return <PuzzleSheet<Difficulty> title={title} label={t('level')} initial="easy" options={levels} page={(difficulty) => ({ kind: 'pyramids', difficulty })} />;
        case 'magic-squares':
            return <PuzzleSheet<Difficulty> title={title} label={t('level')} initial="easy" options={levels} page={(difficulty) => ({ kind: 'magic', difficulty })} />;
        case 'sudoku-for-kids':
            return <PuzzleSheet<SudokuSize> title={title} label={t('gridSize')} initial={4} options={([4, 6, 9] as const).map((n) => [n, `${n} × ${n}`] as const)} page={(size) => ({ kind: 'sudoku', size })} />;
        case 'multiplication-bingo': return <BingoSheet title={title} />;
        case 'multiplication-flash-cards': return <FlashCards title={title} />;
        case 'certificate': return <CertificateSheet />;
    }
}
