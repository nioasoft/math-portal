'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { Clock, Ruler, Scale, Shuffle } from 'lucide-react';
import { UNIT_TYPES, createUnits, parseUnitParams, unitToParams, type UnitSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarTabs, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: UnitSettings = { type: 'length' };
const ICONS = { length: Ruler, weight: Scale, time: Clock, mixed: Shuffle };

export default function UnitsClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseUnitParams,
        toParams: unitToParams,
        create: createUnits,
    });

    return (
        <WorksheetWorkspace
            title={t('units.title')}
            breadcrumb="units"
            helpHref="/help/units"
            analytics={{ worksheet_type: 'units', difficulty: settings.type }}
            controls={<ToolbarTabs label={t('units.tabLabel')} value={settings.type}
                options={UNIT_TYPES.map(type => {
                    const Icon = ICONS[type];
                    return { value: type, label: t(`units.types.${type}`), icon: <Icon size={16} aria-hidden="true" /> };
                })}
                onChange={type => update({ type })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t(`units.worksheetTitles.${settings.type}`)} instruction={t('units.instruction')}
                items={problems} perPage={10} variant="units" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="inherit" className="worksheet-problem flex items-center justify-between border-b border-slate-100 pb-4 text-2xl font-bold text-slate-800">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                <div className="flex items-center gap-2 min-w-[120px]">
                                    <span className="font-mono">{notation.number(problem.value)}</span>
                                    <span className="text-base font-normal text-slate-600">{t(`units.unitNames.${problem.from}`)}</span>
                                </div>
                                <span className="text-slate-500">=</span>
                                <div className="flex items-center gap-2 min-w-[120px] justify-end relative">
                                    {answers
                                        ? <span className="font-mono text-red-600">{notation.number(problem.answer)}</span>
                                        : <div className="w-24 h-8 border-b-2 border-slate-300 border-dashed"></div>}
                                    <span className="text-base font-normal text-slate-600">{t(`units.unitNames.${problem.to}`)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('units.content.title')}
                description={t('units.content.description')}
                features={t.raw('units.content.features') as string[]}
                benefits={[
                    {
                        title: t('units.content.benefits.magnitude.title'),
                        text: t('units.content.benefits.magnitude.text')
                    },
                    {
                        title: t('units.content.benefits.multiplication.title'),
                        text: t('units.content.benefits.multiplication.text')
                    },
                    {
                        title: t('units.content.benefits.practical.title'),
                        text: t('units.content.benefits.practical.text')
                    }
                ]}
                tips={t.raw('units.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
