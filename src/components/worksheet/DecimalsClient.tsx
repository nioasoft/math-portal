'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { DECIMAL_DIGITS, DECIMAL_OPERATIONS, createDecimals, decimalToParams, parseDecimalParams, type DecimalOperand, type DecimalSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarSelect, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: DecimalSettings = { op: 'mixed', digits: '2' };
const OPERATION_LABELS = { mixed: 'arithmetic.mixed.addSubWithSymbol', add: 'operations.additionWithSymbol', sub: 'operations.subtractionWithSymbol' };
const DIGIT_LABELS = { 1: 'decimals.digits.one', 2: 'decimals.digits.two', mixed: 'decimals.digits.mixed' };

export default function DecimalsClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseDecimalParams,
        toParams: decimalToParams,
        create: createDecimals,
    });
    /** `width` decimals are reserved, so the decimal points line up even when one number is shorter. */
    const decimal = ({ hundredths, digits }: DecimalOperand, width: number) => (
        <>{notation.fixed(hundredths / 100, digits)}{digits < width && <span className="invisible" aria-hidden="true">0</span>}</>
    );

    return (
        <WorksheetWorkspace
            title={t('decimals.title')}
            breadcrumb="decimals"
            helpHref="/help/decimals"
            analytics={{ worksheet_type: 'decimals', operation: settings.op, difficulty: `digits-${settings.digits}` }}
            controls={<>
                <ToolbarSelect id="decimal-operation" label={t('decimals.operationLabel')} value={settings.op}
                    options={DECIMAL_OPERATIONS.map(op => ({ value: op, label: t(OPERATION_LABELS[op]) }))}
                    onChange={op => update({ op })} />
                <ToolbarSelect id="decimal-digits" label={t('decimals.digits.label')} value={settings.digits}
                    options={DECIMAL_DIGITS.map(digits => ({ value: digits, label: t(DIGIT_LABELS[digits]) }))}
                    onChange={digits => update({ digits })} />
            </>}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t('decimals.worksheetTitle')}
                items={problems} perPage={12} variant="decimals" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="ltr" className="worksheet-problem">
                                <span className="worksheet-number">{offset + index + 1}</span>
                                <div className="inline-grid grid-cols-[auto_1fr] font-medium font-mono leading-none me-auto content-end w-fit">
                                    <div></div>
                                    <div className="text-right pb-1">{decimal(problem.a, problem.answer.digits)}</div>
                                    <div className="pt-1 pe-3 border-b-2 border-slate-900 pb-2">{notation.operator(problem.op)}</div>
                                    <div className="text-right border-b-2 border-slate-900 pb-2">{decimal(problem.b, problem.answer.digits)}</div>
                                    {/* Always rendered, so practice and answer pages share one layout. */}
                                    <div></div>
                                    <div className={`text-right pt-2 text-red-600 font-bold min-h-[1.5em] ${answers ? 'visible' : 'invisible'}`}>{decimal(problem.answer, problem.answer.digits)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('decimals.content.title')}
                description={t('decimals.content.description')}
                features={t.raw('decimals.content.features') as string[]}
                benefits={[
                    {
                        title: t('decimals.content.benefits.decimalPoint.title'),
                        text: t('decimals.content.benefits.decimalPoint.text')
                    },
                    {
                        title: t('decimals.content.benefits.realLife.title'),
                        text: t('decimals.content.benefits.realLife.text')
                    },
                    {
                        title: t('decimals.content.benefits.independence.title'),
                        text: t('decimals.content.benefits.independence.text')
                    }
                ]}
                tips={t.raw('decimals.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
