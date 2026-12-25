'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { FRACTION_LEVELS, createFractions, fractionToParams, parseFractionParams, type Fraction, type FractionSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarSelect, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: FractionSettings = { level: '1' };

/** Whole numbers, proper and improper fractions, and mixed numbers. */
function FractionDisplay({ value }: { value: Fraction }): React.ReactElement {
    if (value.n === 0) return <span>{value.whole}</span>;
    return (
        <div className="flex items-center gap-1">
            {value.whole > 0 && <span className="text-3xl font-bold -mt-1 text-slate-700">{value.whole}</span>}
            <div className="flex flex-col items-center">
                <span className="text-slate-800">{value.n}</span>
                <span className="w-full border-t-2 border-slate-800 my-1"></span>
                <span className="text-slate-800">{value.d}</span>
            </div>
        </div>
    );
}

export default function FractionsClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseFractionParams,
        toParams: fractionToParams,
        create: createFractions,
    });

    return (
        <WorksheetWorkspace
            title={t('fractions.generatorTitle')}
            breadcrumb="fractions"
            helpHref="/help/fractions"
            analytics={{ worksheet_type: 'fractions', difficulty: `level${settings.level}` }}
            controls={<ToolbarSelect id="difficulty" label={t('fractions.difficultyLabel')} value={settings.level}
                options={FRACTION_LEVELS.map(level => ({ value: level, label: t(`fractions.levels.level${level}`) }))}
                onChange={level => update({ level })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t(`fractions.worksheetTitles.level${settings.level}`)}
                items={problems} perPage={8} variant="fractions" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="ltr" className="worksheet-problem flex items-center text-2xl font-bold justify-center">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                <FractionDisplay value={problem.f1} />
                                {problem.f2 && <>
                                    <span className="mx-4 text-3xl pb-2 text-slate-500">{notation.operator(problem.op)}</span>
                                    <FractionDisplay value={problem.f2} />
                                </>}
                                <span className="mx-4 text-slate-500">=</span>
                                {problem.op === 'expand' ? (
                                    <div className="flex flex-col items-center">
                                        <span className={`min-w-14 min-h-[1.5em] rounded border-2 border-dashed border-slate-200 px-1 text-center ${answers ? 'text-indigo-700' : ''}`}>{answers ? problem.answer.n : ''}</span>
                                        <span className="w-full border-t-2 border-slate-800 my-1"></span>
                                        <span className="text-slate-800">{problem.answer.d}</span>
                                    </div>
                                ) : (
                                    <div className="border-2 border-slate-200 border-dashed w-24 h-24 rounded-lg flex items-center justify-center text-indigo-700">
                                        {answers && <FractionDisplay value={problem.answer} />}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('fractions.content.title')}
                description={t('fractions.content.description')}
                features={t.raw('fractions.content.features') as string[]}
                benefits={[
                    {
                        title: t('fractions.content.benefits.deepUnderstanding.title'),
                        text: t('fractions.content.benefits.deepUnderstanding.text')
                    },
                    {
                        title: t('fractions.content.benefits.examPrep.title'),
                        text: t('fractions.content.benefits.examPrep.text')
                    }
                ]}
                tips={t.raw('fractions.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
