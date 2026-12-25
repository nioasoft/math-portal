'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { LEVELS, createPercentages, levelToParams, parsePercentageParams, type LevelSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarTabs, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: LevelSettings = { level: 'medium' };

export default function PercentageClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parsePercentageParams,
        toParams: levelToParams,
        create: createPercentages,
    });

    return (
        <WorksheetWorkspace
            title={t('percentage.title')}
            breadcrumb="percentage"
            helpHref="/help/percentage"
            analytics={{ worksheet_type: 'percentage', difficulty: settings.level }}
            controls={<ToolbarTabs label={t('series.difficultyLabel')} value={settings.level}
                options={LEVELS.map(level => ({ value: level, label: t(`series.difficulties.${level}`) }))}
                onChange={level => update({ level })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t('percentage.worksheetTitle')} instruction={t('percentage.instruction')}
                items={problems} perPage={10} variant="percentage" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="inherit" className="worksheet-problem flex flex-col gap-8 border-b border-slate-100 pb-6">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                <div className="text-2xl font-bold text-slate-800 font-mono whitespace-nowrap">
                                    <bdi>{notation.percent(problem.percent)}</bdi> <span className="text-slate-600 font-sans text-xl mx-2">{t('percentage.of')}</span> {notation.number(problem.total)} =
                                    {answers && <span className="text-red-600 ms-2">{notation.number(problem.answer)}</span>}
                                </div>
                                <div className="w-full h-px border-b border-slate-300 border-dashed"></div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('percentage.content.title')}
                description={t('percentage.content.description')}
                features={t.raw('percentage.content.features') as string[]}
                benefits={[
                    {
                        title: t('percentage.content.benefits.realLife.title'),
                        text: t('percentage.content.benefits.realLife.text')
                    },
                    {
                        title: t('percentage.content.benefits.fractionConnection.title'),
                        text: t('percentage.content.benefits.fractionConnection.text')
                    },
                    {
                        title: t('percentage.content.benefits.quickThinking.title'),
                        text: t('percentage.content.benefits.quickThinking.text')
                    }
                ]}
                tips={t.raw('percentage.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
