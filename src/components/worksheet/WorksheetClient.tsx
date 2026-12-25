'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import {
    ARITHMETIC_RANGES, DEFAULT_ARITHMETIC, MathEngine, TIMES_TABLES, arithmeticControls, arithmeticToParams, parseArithmeticParams,
    type ArithmeticSettings, type TimesTable, type WorksheetOperation, type WorksheetProblem,
} from '@/lib/math-engine';
import { trackGenerateEvent } from '@/lib/analytics';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarSelect, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

/** Three standard pages, or two compact ones. Small spaces of exercises yield fewer. */
const MAX_PROBLEMS = 36;
const OPERATIONS: { value: WorksheetOperation; label: string; name: string; help: string }[] = [
    { value: '+', label: 'operations.additionWithSymbol', name: 'operations.addition', help: '/help/addition' },
    { value: '-', label: 'operations.subtractionWithSymbol', name: 'operations.subtraction', help: '/help/subtraction' },
    { value: '+-', label: 'arithmetic.mixed.addSubWithSymbol', name: 'arithmetic.mixed.addSub', help: '/help/addition' },
    { value: '*', label: 'operations.multiplicationWithSymbol', name: 'operations.multiplication', help: '/help/multiplication' },
    { value: ':', label: 'operations.divisionWithSymbol', name: 'operations.division', help: '/help/division' },
    { value: '*:', label: 'arithmetic.mixed.mulDivWithSymbol', name: 'arithmetic.mixed.mulDiv', help: '/help/multiplication' },
];
const createProblems = (settings: ArithmeticSettings) => MathEngine.generateWorksheet(MAX_PROBLEMS, settings);

export default function WorksheetClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const locale = useLocale() as Locale;
    const notation = worksheetNotation(locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULT_ARITHMETIC,
        parse: parseArithmeticParams,
        toParams: arithmeticToParams,
        create: createProblems,
    });
    const { operation, range, carry, table, remainder, format } = settings;
    const shown = arithmeticControls(settings);
    const current = OPERATIONS.find(option => option.value === operation) ?? OPERATIONS[0];

    const tableName = (value: TimesTable) => value === 'all' ? t('arithmetic.table.all')
        : value === '1-5' ? t('arithmetic.table.low') : t('arithmetic.table.one', { table: value });
    const withOption = (title: string, option: string) => t('arithmetic.titleWithOption', { title, option });

    let title = shown.range
        ? t('generator.titleFormat', { operation: t(current.name), range: notation.number(range) })
        : withOption(t(current.name), tableName(table));
    if (carry !== 'any') title = withOption(title, t(`arithmetic.carry.${carry}`));
    if (remainder) title = withOption(title, t('arithmetic.remainder.yes'));
    if (format === 'missing') title = withOption(title, t('arithmetic.format.missing'));

    const bounds = { min: notation.number(MathEngine.difficultyFloor(range)), max: notation.number(range) };
    const has = (sign: string) => operation.includes(sign);
    const note = [
        has('+') && t('document.difficultyAddition', bounds),
        has('-') && t('document.difficultySubtraction', bounds),
        !shown.range && t('arithmetic.table.summary', { table: tableName(table) }),
        shown.range && has('*') && t('document.difficultyMultiplication', bounds),
        shown.range && has(':') && t(remainder ? 'arithmetic.remainder.summary' : 'document.difficultyDivision', bounds),
        carry === 'no' && t('arithmetic.carry.summaryNo'),
        carry === 'yes' && t('arithmetic.carry.summaryYes'),
    ].filter(Boolean).join(' ');

    const refresh = () => {
        regenerate();
        // Only a deliberate refresh counts as generating a worksheet; loading the page does not.
        trackGenerateEvent({ worksheet_type: 'math', operation, range, trigger: 'manual' });
    };

    const renderProblem = (problem: WorksheetProblem, answers: boolean) => {
        const blank = (value: number, key?: string) => (
            <span key={key} className="inline-block min-w-12 border-b border-slate-600 text-center font-bold text-red-600">{answers ? notation.number(value) : '\u00a0'}</span>
        );
        if (problem.missing) {
            return (
                <div className="font-mono flex flex-wrap items-center justify-center gap-x-2 gap-y-1" dir="ltr">
                    {problem.missing === 'num1' ? blank(problem.num1) : <span>{notation.number(problem.num1)}</span>}
                    <span>{notation.operator(problem.operator)}</span>
                    {problem.missing === 'num2' ? blank(problem.num2) : <span>{notation.number(problem.num2)}</span>}
                    <span className="whitespace-nowrap">= {notation.number(problem.answer)}</span>
                </div>
            );
        }
        if (problem.operator === ':') {
            return (
                <div className="font-mono flex flex-wrap items-center justify-center gap-2" dir="ltr">
                    <span>{notation.number(problem.num1)} {notation.operator(':')} <span className="whitespace-nowrap">{notation.number(problem.num2)} =</span></span>
                    {problem.remainder > 0
                        ? <span className="text-center">{t.rich('arithmetic.remainder.answer', {
                            quotient: () => blank(problem.answer, 'quotient'),
                            // The remainder may move to its own line, but never loses its label or bracket.
                            rest: chunks => <span key="rest" className="inline-block whitespace-nowrap">{chunks}</span>,
                            remainder: () => blank(problem.remainder, 'remainder'),
                        })}</span>
                        : blank(problem.answer)}
                </div>
            );
        }
        return (
            <div className="inline-grid grid-cols-[auto_1fr] font-medium font-mono leading-none me-auto content-end w-fit">
                <div></div>
                <div className="text-right pb-1">{notation.number(problem.num1)}</div>
                <div className="pt-1 pe-3 border-b-2 border-slate-900 pb-2">{notation.operator(problem.operator)}</div>
                <div className="text-right border-b-2 border-slate-900 pb-2">{notation.number(problem.num2)}</div>
                {/* Always rendered, so practice and answer pages share one layout. */}
                <div></div>
                <div className={`text-right pt-2 text-red-600 font-bold min-h-[1.5em] ${answers ? 'visible' : 'invisible'}`}>{notation.number(problem.answer)}</div>
            </div>
        );
    };

    return (
        <WorksheetWorkspace
            title={t('generator.title')}
            breadcrumb="math"
            helpHref={current.help}
            analytics={{ worksheet_type: 'math', operation, range }}
            count={problems.length}
            onRefresh={refresh}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
            note={note}
            controls={<>
                <ToolbarSelect id="operation" hideLabel label={t('controls.selectOperation')} value={operation}
                    options={OPERATIONS.map(option => ({ value: option.value, label: t(option.label) }))}
                    onChange={value => update({ operation: value })} />
                {shown.table && <ToolbarSelect id="table" label={t('arithmetic.table.label')} value={String(table)}
                    options={TIMES_TABLES.map(value => ({ value: String(value), label: tableName(value) }))}
                    // Leaving a table lands on the full 10 × 10 range, not on the few facts within 10.
                    onChange={value => update({ table: TIMES_TABLES.find(item => String(item) === value) ?? 'all', range: value === 'all' ? 100 : range })} />}
                {shown.range && <ToolbarSelect id="range" label={t('range.label')} value={String(range)}
                    options={ARITHMETIC_RANGES.map(value => ({ value: String(value), label: t('range.upTo', { value: notation.number(value) }) }))}
                    onChange={value => update({ range: Number(value) })} />}
                {shown.carry && <ToolbarSelect id="carry" label={t('arithmetic.carry.label')} value={carry}
                    options={(['any', 'no', 'yes'] as const).map(value => ({ value, label: t(`arithmetic.carry.${value}`) }))}
                    onChange={value => update({ carry: value })} />}
                {shown.remainder && <ToolbarSelect id="remainder" label={t('arithmetic.remainder.label')} value={remainder ? 'yes' : 'no'}
                    options={(['no', 'yes'] as const).map(value => ({ value, label: t(`arithmetic.remainder.${value}`) }))}
                    onChange={value => update({ remainder: value === 'yes' })} />}
                {shown.format && <ToolbarSelect id="format" label={t('arithmetic.format.label')} value={format}
                    options={(['standard', 'missing'] as const).map(value => ({ value, label: t(`arithmetic.format.${value}`) }))}
                    onChange={value => update({ format: value })} />}
            </>}
        >
            <WorksheetDocument title={title}
                instruction={remainder ? t('arithmetic.remainder.instruction') : format === 'missing' ? t('arithmetic.format.instruction') : undefined}
                items={problems} perPage={12} variant="math" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="ltr" className="worksheet-problem">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                {renderProblem(problem, answers)}
                            </div>
                        ))}
                    </div>
                )}
            />

            <p className="text-center mt-8 text-slate-600 text-sm print:hidden">{t('print.hint')}</p>

            <ContentSection
                title={t('content.title')}
                description={t('content.description')}
                features={t.raw('content.features') as string[]}
                benefits={[
                    {
                        title: t('content.benefits.saveMoney.title'),
                        text: t('content.benefits.saveMoney.text')
                    },
                    {
                        title: t('content.benefits.focusedPractice.title'),
                        text: t('content.benefits.focusedPractice.text')
                    },
                    {
                        title: t('content.benefits.alwaysAvailable.title'),
                        text: t('content.benefits.alwaysAvailable.text')
                    }
                ]}
                tips={t.raw('content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
