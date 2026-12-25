'use client';

import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { worksheetNotation } from '@/components/worksheet/notation';
import { SheetPage, SheetPreview } from '@/components/worksheet/SheetPage';
import { createExercises, seededRandom, type WorksheetSlug, type Exercise } from '@/lib/landing/exercises';
import { paginateAnswers, WORD_PROBLEMS_PER_PAGE, WORKBOOK_GRADES, WORKBOOK_PUZZLES, WORKBOOK_TOPICS, type WorkbookGrade } from '@/lib/landing/workbooks';
import { findWorksheetTopic, PER_PAGE, sheetInstruction, worksheetTopicsForGrade } from '@/lib/landing/worksheets';
import { WordProblemEngine, type WordProblemCopy } from '@/lib/word-problem-engine';
import { CertificatePage } from './CertificatePage';
import { ExerciseList, Tokens } from './ExerciseView';
import { drawPuzzle, PuzzleView } from './Puzzles';
import { SheetToolbar } from './SheetToolbar';

/** The static HTML holds the first pages only; the rest is added in the browser. */
const STATIC_PAGES = 3;
const useIsClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);

const Star = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
);

interface Page { key: string; render: (page: number, pages: number) => ReactNode }

/** A cover, two pages per skill, word problems, puzzles, a certificate and a compact answer key. */
/** Height of an answer block in rows of the key: a heading and five answers a row, fractions being taller. */
const answerRows = (exercises: Exercise[]) =>
    1.5 + Math.ceil(exercises.length / 5) * (exercises.some(({ answer }) => answer.some((token) => token.t === 'frac')) ? 1.8 : 1);

export function WorkbookSheet({ grade: initialGrade, names, custom = false }: { grade: WorkbookGrade; names: Record<string, string>; custom?: boolean }) {
    const t = useTranslations('landing.activities');
    const tRoot = useTranslations();
    const locale = useLocale() as Locale;
    const isClient = useIsClient();
    const [grade, setGrade] = useState(initialGrade);
    const [skills, setSkills] = useState<readonly WorksheetSlug[]>(WORKBOOK_TOPICS[initialGrade]);
    const [perSkill, setPerSkill] = useState(2);
    const [name, setName] = useState('');
    const [parts, setParts] = useState({ words: true, puzzles: true, certificate: true, answers: true });
    const [seed, setSeed] = useState<number>(initialGrade * 101);
    const [expanded, setExpanded] = useState(false);

    const gradeName = tRoot(`common.grades.grade${grade}`);
    const title = t('workbook.cover', { grade: gradeName });
    const order = [...new Set([...WORKBOOK_TOPICS[grade], ...WORKBOOK_GRADES.flatMap((id) => worksheetTopicsForGrade(id).map((topic) => topic.slug))])];
    const chosen = order.filter((slug) => skills.includes(slug));

    const sheets = useMemo(() => chosen.map((slug, index) => {
        const { layout } = findWorksheetTopic(slug)!;
        return { slug, layout, exercises: createExercises(slug, PER_PAGE[layout] * perSkill, seededRandom(seed + index * 7919)) };
    // `chosen` is derived from these.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [chosen.join(), perSkill, seed]);
    const puzzles = useMemo(() => WORKBOOK_PUZZLES[grade].map((page, index) => drawPuzzle(page, seededRandom(seed + 31 * (index + 1)))), [grade, seed]);
    const words = useMemo(() => {
        void seed;
        return isClient ? WordProblemEngine.generateSheet(WORD_PROBLEMS_PER_PAGE, grade, tRoot.raw('worksheet.wordProblems.engine') as WordProblemCopy, worksheetNotation(locale)) : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isClient, seed, grade, locale]);

    const practice: Page[] = [];
    const answerBlocks: { key: string; title: string; items: ReactNode[]; start: number; rows: number }[] = [];
    for (const { slug, layout, exercises } of sheets) {
        const perPage = PER_PAGE[layout];
        for (let part = 0; part < perSkill; part++) {
            const items = exercises.slice(part * perPage, (part + 1) * perPage);
            const key = `${slug}-${part}`;
            practice.push({ key, render: (page, pages) => (
                <SheetPage key={key} title={names[slug]} instruction={tRoot(`landing.sheet.${sheetInstruction(slug)}`)} kicker={title} personal={false} variant={`ready worksheet-ready-${layout}`} page={page} pages={pages}>
                    <ExerciseList exercises={items} offset={part * perPage} layout={layout} answers={false} />
                </SheetPage>
            ) });
            answerBlocks.push({ key, title: names[slug], start: part * perPage + 1, rows: answerRows(items), items: items.map((exercise) => <Tokens key={exercise.id} tokens={exercise.answer} />) });
        }
    }
    const wordTitle = tRoot('worksheet.wordProblems.worksheetTitle');
    if (parts.words) {
        practice.push({ key: 'words', render: (page, pages) => (
            <SheetPage key="words" title={wordTitle} kicker={title} personal={false} variant="ready worksheet-ready-words" page={page} pages={pages}>
                <ol className="worksheet-grid">{words.map((problem) => <li key={problem.id}><p>{problem.question}</p></li>)}</ol>
            </SheetPage>
        ) });
        answerBlocks.push({ key: 'words', title: wordTitle, start: 1, rows: 1.5 + Math.ceil(words.length / 2), items: words.map((problem) => <bdi key={problem.id} dir="ltr">{problem.expression} = {worksheetNotation(locale).number(problem.answer)}</bdi>) });
    }
    const puzzlePage = (index: number, answers: boolean): Page => {
        const data = puzzles[index];
        const key = `puzzle-${index}-${answers}`;
        return { key, render: (page, pages) => (
            <SheetPage key={key} title={t(`puzzles.titles.${data.kind}`)} instruction={answers ? undefined : t(`puzzles.${data.kind}`)} kicker={answers ? undefined : title} personal={false} answers={answers} variant="puzzle" page={page} pages={pages}>
                <PuzzleView data={data} answers={answers} />
            </SheetPage>
        ) };
    };
    if (parts.puzzles) {
        // One puzzle halfway, one as a reward at the end.
        practice.splice(Math.ceil(practice.length / 2), 0, puzzlePage(0, false));
        practice.push(puzzlePage(1, false));
    }

    const back: Page[] = [];
    if (parts.certificate) back.push({ key: 'certificate', render: (page, pages) => <CertificatePage key="certificate" name={name} reason="workbook" page={page} pages={pages} /> });
    if (parts.answers) {
        paginateAnswers(answerBlocks).forEach((blocks, at) => {
            back.push({ key: `answers-${at}`, render: (page, pages) => (
                <SheetPage key={`answers-${at}`} title={title} answers variant="ready worksheet-key" page={page} pages={pages}>
                    {blocks.map((block) => (
                        <section key={block.key}>
                            <h3>{block.title}</h3>
                            <ol data-wide={block.key === 'words'}>{block.items.map((item, i) => <li key={i}><small>{block.start + i}.</small> <span dir={block.key === 'words' ? 'ltr' : undefined}>{item}</span></li>)}</ol>
                        </section>
                    ))}
                </SheetPage>
            ) });
        });
        // The colouring page explains itself: the picture is the answer.
        if (parts.puzzles) puzzles.forEach((data, index) => { if (data.kind !== 'color') back.push(puzzlePage(index, true)); });
    }

    const contents = [
        ...chosen.map((slug) => ({ key: slug, label: names[slug], stars: perSkill })),
        ...(parts.words ? [{ key: 'words', label: wordTitle, stars: 1 }] : []),
        ...(parts.puzzles ? puzzles.map((data) => ({ key: data.kind, label: t(`puzzles.titles.${data.kind}`), stars: 1 })) : []),
    ];
    const cover: Page = { key: 'cover', render: (page, pages) => (
        <SheetPage key="cover" title="" bare variant="cover" personal={false} page={page} pages={pages}>
            <div className="cover">
                <div className="cover-art" aria-hidden="true"><span>7</span><span>+</span><span>3</span><span>=</span><span>?</span></div>
                <p className="cover-title">{title}</p>
                <p className="cover-name">{t('workbook.belongsTo')} {name ? <b>{name}</b> : <i />}</p>
                <h3>{t('workbook.contents')}</h3>
                <p>{t('workbook.contentsHint')}</p>
                <ul>{contents.map((item) => <li key={item.key}><span>{item.label}</span><span>{Array.from({ length: item.stars }, (_, i) => <Star key={i} />)}</span></li>)}</ul>
            </div>
        </SheetPage>
    ) };
    const all = [cover, ...practice, ...back];
    const visible = isClient ? all : all.slice(0, STATIC_PAGES);

    const toggle = (slug: WorksheetSlug) => setSkills((current) => {
        if (!current.includes(slug)) return [...current, slug];
        return current.length > 1 ? current.filter((other) => other !== slug) : current;
    });
    const groups = custom ? WORKBOOK_GRADES.map((id) => ({ id, slugs: worksheetTopicsForGrade(id).map((topic) => topic.slug) })) : [{ id: grade, slugs: WORKBOOK_TOPICS[grade] }];
    const checkbox = 'flex min-h-11 items-center gap-2 text-slate-800';

    return (
        <>
            <div className="mb-6 grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 lg:grid-cols-[2fr_1fr] print:hidden">
                <fieldset>
                    <legend className="mb-2 text-lg font-black text-slate-900">{t('workbook.skills')}</legend>
                    {groups.map(({ id, slugs }) => {
                        const list = (
                            <div className="grid gap-x-4 sm:grid-cols-2">
                                {slugs.map((slug) => <label key={slug} className={checkbox}><input type="checkbox" className="size-5 shrink-0 accent-orange-700" checked={skills.includes(slug)} onChange={() => toggle(slug)} />{names[slug]}</label>)}
                            </div>
                        );
                        return custom ? (
                            <details key={`${grade}-${id}`} open={id === grade} className="border-t border-slate-200 first-of-type:border-0">
                                <summary className="min-h-11 cursor-pointer py-2.5 font-bold text-slate-800">{tRoot(`common.grades.grade${id}`)} ({slugs.filter((slug) => skills.includes(slug)).length}/{slugs.length})</summary>
                                {list}
                            </details>
                        ) : <div key={id}>{list}</div>;
                    })}
                </fieldset>
                <div className="flex flex-col gap-3 [&_input[type=text]]:min-h-11 [&_input[type=text]]:rounded-xl [&_input[type=text]]:border [&_input[type=text]]:border-slate-300 [&_input[type=text]]:px-3 [&_select]:min-h-11 [&_select]:rounded-xl [&_select]:border [&_select]:border-slate-300 [&_select]:bg-white [&_select]:px-3">
                    {custom && (
                        <label className="flex flex-col gap-1 font-bold text-slate-800">{t('workbook.grade')}
                            <select value={grade} onChange={(event) => { const next = Number(event.target.value) as WorkbookGrade; setGrade(next); setSkills(WORKBOOK_TOPICS[next]); }}>
                                {WORKBOOK_GRADES.map((id) => <option key={id} value={id}>{tRoot(`common.grades.grade${id}`)}</option>)}
                            </select>
                        </label>
                    )}
                    <label className="flex flex-col gap-1 font-bold text-slate-800">{t('workbook.name')}<input type="text" maxLength={40} value={name} onChange={(event) => setName(event.target.value)} /></label>
                    <label className="flex flex-col gap-1 font-bold text-slate-800">{t('workbook.perSkill')}
                        <select value={perSkill} onChange={(event) => setPerSkill(Number(event.target.value))}><option value={1}>1</option><option value={2}>2</option></select>
                    </label>
                    <div>
                        {(['words', 'puzzles', 'certificate', 'answers'] as const).map((part) => (
                            <label key={part} className={checkbox}><input type="checkbox" className="size-5 shrink-0 accent-orange-700" checked={parts[part]} onChange={() => setParts({ ...parts, [part]: !parts[part] })} />{t(`workbook.${part}`)}</label>
                        ))}
                    </div>
                </div>
            </div>
            <SheetToolbar onRefresh={() => setSeed(Math.floor(Math.random() * 1e9))}>
                <span role="status" className="font-bold text-slate-700">{t('workbook.pages', { count: all.length })}</span>
            </SheetToolbar>
            <div className="workbook-preview" data-expanded={expanded}><SheetPreview>{visible.map((page, index) => page.render(index + 1, all.length))}</SheetPreview></div>
            <button type="button" onClick={() => setExpanded(!expanded)} className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-5 font-bold text-slate-700 hover:bg-slate-50 print:hidden">
                {expanded ? t('workbook.collapse') : t('workbook.expand', { count: all.length })}
            </button>
        </>
    );
}
