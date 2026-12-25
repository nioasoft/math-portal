'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { LEVELS, createSeries, levelToParams, parseSeriesParams, type LevelSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarTabs, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: LevelSettings = { level: 'easy' };

export default function SeriesClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseSeriesParams,
        toParams: levelToParams,
        create: createSeries,
    });

    return (
        <WorksheetWorkspace
            title={t('series.title')}
            breadcrumb="series"
            helpHref="/help/series"
            analytics={{ worksheet_type: 'series', difficulty: settings.level }}
            controls={<ToolbarTabs label={t('series.difficultyLabel')} value={settings.level}
                options={LEVELS.map(level => ({ value: level, label: t(`series.difficulties.${level}`) }))}
                onChange={level => update({ level })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            {/* Hard sheets multiply and divide, so they are not arithmetic sequences. */}
            <WorksheetDocument title={t(settings.level === 'hard' ? 'series.worksheetTitleHard' : 'series.worksheetTitle')} instruction={t('series.instruction')}
                items={problems} perPage={8} variant="series" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="ltr" className="worksheet-problem border-b border-slate-100 pb-4">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                <div className="flex items-center justify-between text-2xl font-bold font-mono text-slate-800">
                                    {problem.sequence.map((value, position) => (
                                        <div key={position} className="relative w-16 text-center">
                                            {position !== problem.hidden ? <span>{notation.number(value)}</span>
                                                : answers ? <span className="text-red-600">{notation.number(value)}</span>
                                                    : <div className="mx-auto w-12 h-8 border-b-2 border-slate-300 border-dashed"></div>}
                                            {position < problem.sequence.length - 1 && (
                                                <span className="absolute -right-4 top-0 text-slate-500 pointer-events-none">,</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className={`text-xs text-center mt-2 text-slate-600 min-h-[1.25em] ${answers ? 'visible' : 'invisible'}`}>{t('series.rule')} <bdi>{notation.operator(problem.step.operator)}{notation.number(problem.step.value)}</bdi></div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('series.content.title')}
                description={t('series.content.description')}
                features={t.raw('series.content.features') as string[]}
                benefits={[
                    {
                        title: t('series.content.benefits.patterns.title'),
                        text: t('series.content.benefits.patterns.text')
                    },
                    {
                        title: t('series.content.benefits.flexibility.title'),
                        text: t('series.content.benefits.flexibility.text')
                    },
                    {
                        title: t('series.content.benefits.arithmetic.title'),
                        text: t('series.content.benefits.arithmetic.text')
                    }
                ]}
                tips={t.raw('series.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
