'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { GEOMETRY_TOPICS, createGeometry, geometryToParams, parseGeometryParams, type GeometryProblem, type GeometrySettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarSelect, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: GeometrySettings = { topic: 'rect' };

export default function GeometryClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseGeometryParams,
        toParams: geometryToParams,
        create: createGeometry,
    });

    const unit = t('geometry.unit');
    const squared = t('geometry.unitSquared');

    /** Label and answer of every line under a figure. */
    const answerRows = (p: GeometryProblem): [string, string][] => {
        switch (p.topic) {
            case 'rect': return [
                [`${t('geometry.area')}:`, `${notation.number(p.width * p.height)} ${squared}`],
                [`${t('geometry.perimeter')}:`, `${notation.number(2 * (p.width + p.height))} ${unit}`],
            ];
            case 'triangle': return [[`${t('geometry.area')}:`, `${notation.number((p.base * p.height) / 2)} ${squared}`]];
            case 'angle': return [[t('geometry.labels.angleType'), t(`geometry.angleTypes.${p.degrees < 90 ? 'acute' : p.degrees === 90 ? 'right' : p.degrees < 180 ? 'obtuse' : 'straight'}`)]];
            case 'circle': return [
                [t('geometry.labels.circumference'), `${notation.fixed(2 * Math.PI * p.radius, 2)} ${unit}`],
                [t('geometry.labels.circleArea'), `${notation.fixed(Math.PI * p.radius * p.radius, 2)} ${squared}`],
            ];
        }
    };

    const renderShape = (p: GeometryProblem) => {
        if (p.topic === 'rect') {
            // content-box keeps the border outside, so the grid shows exactly width × height squares.
            return (
                <div dir="ltr" className="relative box-content border-2 border-slate-800 bg-white"
                    style={{
                        width: `${p.width * 14}px`,
                        height: `${p.height * 14}px`,
                        backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)',
                        backgroundSize: '14px 14px',
                        backgroundPosition: '-1px -1px',
                    }}>
                    <span dir="auto" className="absolute bottom-full left-1/2 -translate-x-1/2 text-base font-bold px-1 whitespace-nowrap"><bdi>{p.width}</bdi> {unit}</span>
                    <span dir="auto" className="absolute right-full top-1/2 -translate-y-1/2 text-base font-bold px-1 whitespace-nowrap"><bdi>{p.height}</bdi> {unit}</span>
                </div>
            );
        }
        if (p.topic === 'triangle') {
            return (
                <div className="flex flex-col items-center gap-1 text-sm font-bold">
                    <svg width="150" height="100" viewBox="0 0 150 106" aria-hidden="true">
                        <path d="M75 4 L145 104 L5 104 Z" fill="none" stroke="#1e293b" strokeWidth="3" />
                        <path d="M75 4 L75 104" stroke="#475569" strokeWidth="2" strokeDasharray="5,3" />
                        <path d="M75 92 h12 v12" fill="none" stroke="#475569" strokeWidth="1.5" />
                    </svg>
                    <span className="whitespace-nowrap">{t('geometry.labels.base')} <bdi>{p.base}</bdi> {unit} · {t('geometry.labels.height')} <bdi>{p.height}</bdi> {unit}</span>
                </div>
            );
        }
        if (p.topic === 'angle') {
            // SVG's y axis points down, so a counter-clockwise angle is negative.
            const radians = (-p.degrees * Math.PI) / 180;
            const point = (length: number) => [75 + length * Math.cos(radians), 80 + length * Math.sin(radians)];
            const [x, y] = point(60);
            const [arcX, arcY] = point(20);
            return (
                <svg width="150" height="100" viewBox="0 0 150 100" className="overflow-visible" aria-hidden="true">
                    <line x1="75" y1="80" x2="135" y2="80" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="75" y1="80" x2={x} y2={y} stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="75" cy="80" r="4" fill="#1e293b" />
                    {p.degrees === 90
                        ? <path d="M75 62 h18 v18" fill="none" stroke="#475569" strokeWidth="2" />
                        : <path d={`M95 80 A 20 20 0 0 0 ${arcX} ${arcY}`} fill="none" stroke="#475569" strokeWidth="2" />}
                </svg>
            );
        }
        return (
            <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="56" fill="none" stroke="#1e293b" strokeWidth="3" />
                <circle cx="60" cy="60" r="3" fill="#1e293b" />
                <line x1="60" y1="60" x2="116" y2="60" stroke="#dc2626" strokeWidth="2" />
                <foreignObject x="58" y="36" width="56" height="22">
                    <div dir="ltr" className="whitespace-nowrap text-center text-[11px] font-bold text-red-700">r=<bdi>{p.radius} {unit}</bdi></div>
                </foreignObject>
            </svg>
        );
    };

    return (
        <WorksheetWorkspace
            title={t('geometry.title')}
            breadcrumb="geometry"
            helpHref="/help/geometry"
            analytics={{ worksheet_type: 'geometry', difficulty: settings.topic }}
            controls={<ToolbarSelect id="topic" label={t('geometry.topicLabel')} value={settings.topic}
                options={GEOMETRY_TOPICS.map(topic => ({ value: topic, label: t(`geometry.topics.${topic}`) }))}
                onChange={topic => update({ topic })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t(`geometry.worksheetTitles.${settings.topic}`)} instruction={settings.topic === 'circle' ? t('document.circleHint') : undefined}
                items={problems} perPage={6} variant="geometry" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="inherit" className="worksheet-problem worksheet-numbered flex flex-col items-center">
                                <span className="absolute start-0 top-0 bg-slate-100 text-slate-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">{offset + index + 1}</span>
                                <div className="mt-3 h-32 flex items-center justify-center w-full">{renderShape(problem)}</div>
                                <div className="mt-6 text-lg space-y-1 w-64 max-w-full">
                                    {answerRows(problem).map(([label, answer]) => (
                                        <div key={label} className="flex justify-between gap-2 border-b border-dotted border-slate-300">
                                            <span>{label}</span>
                                            {answers && <bdi className="whitespace-nowrap text-red-600 font-bold">{answer}</bdi>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('geometry.content.title')}
                description={t('geometry.content.description')}
                features={t.raw('geometry.content.features') as string[]}
                benefits={[
                    {
                        title: t('geometry.content.benefits.visualization.title'),
                        text: t('geometry.content.benefits.visualization.text')
                    },
                    {
                        title: t('geometry.content.benefits.curriculum.title'),
                        text: t('geometry.content.benefits.curriculum.text')
                    }
                ]}
                tips={t.raw('geometry.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
