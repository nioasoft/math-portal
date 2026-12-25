'use client';

import { Fragment, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { LEVELS, createRatios, levelToParams, parseRatioParams, type LevelSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarTabs, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: LevelSettings = { level: 'medium' };

export default function RatioClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseRatioParams,
        toParams: levelToParams,
        create: createRatios,
    });

    return (
        <WorksheetWorkspace
            title={t('ratio.title')}
            breadcrumb="ratio"
            helpHref="/help/ratio"
            analytics={{ worksheet_type: 'ratio', difficulty: settings.level }}
            controls={<ToolbarTabs label={t('series.difficultyLabel')} value={settings.level}
                options={LEVELS.map(level => ({ value: level, label: t(`series.difficulties.${level}`) }))}
                onChange={level => update({ level })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t('ratio.worksheetTitle')} instruction={t('ratio.instruction')}
                items={problems} perPage={10} variant="ratio" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="ltr" className="worksheet-problem flex items-center justify-center font-bold font-mono">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                {problem.terms.map((term, position) => (
                                    <Fragment key={position}>
                                        {position > 0 && <span className={position === 2 ? 'text-slate-500' : ''}>{position === 2 ? '=' : ':'}</span>}
                                        {position !== problem.hidden ? <span>{notation.number(term)}</span>
                                            : answers ? <span className="text-red-600">{notation.number(term)}</span> : <span>___</span>}
                                    </Fragment>
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('ratio.content.title')}
                description={t('ratio.content.description')}
                features={t.raw('ratio.content.features') as string[]}
                benefits={[
                    {
                        title: t('ratio.content.benefits.logicalThinking.title'),
                        text: t('ratio.content.benefits.logicalThinking.text')
                    },
                    {
                        title: t('ratio.content.benefits.practicalUse.title'),
                        text: t('ratio.content.benefits.practicalUse.text')
                    },
                    {
                        title: t('ratio.content.benefits.algebraPrep.title'),
                        text: t('ratio.content.benefits.algebraPrep.text')
                    }
                ]}
                tips={t.raw('ratio.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
