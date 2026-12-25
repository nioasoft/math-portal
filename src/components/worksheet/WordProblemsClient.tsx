'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ContentSection from '@/components/ContentSection';
import type { Locale } from '@/i18n/config';
import { useWorksheetGenerator } from '@/lib/useWorksheetParams';
import { WordProblemEngine, type WordProblemCopy } from '@/lib/word-problem-engine';
import { WORD_GRADES, parseWordParams, wordToParams, type WordSettings } from './generators';
import { WorksheetDocument } from './WorksheetDocument';
import { ToolbarSelect, WorksheetWorkspace } from './WorksheetWorkspace';
import { worksheetNotation } from './notation';

const DEFAULTS: WordSettings = { grade: '1' };

export default function WordProblemsClient(): React.ReactElement {
    const t = useTranslations('worksheet');
    const notation = worksheetNotation(useLocale() as Locale);
    const [showAnswers, setShowAnswers] = useState(false);
    const copy = t.raw('wordProblems.engine') as WordProblemCopy;
    const { settings, problems, update, regenerate } = useWorksheetGenerator({
        defaults: DEFAULTS,
        parse: parseWordParams,
        toParams: wordToParams,
        create: ({ grade }: WordSettings) => WordProblemEngine.generateSheet(12, Number(grade), copy, notation),
    });

    return (
        <WorksheetWorkspace
            title={t('wordProblems.title')}
            breadcrumb="wordProblems"
            helpHref="/help/word-problems"
            analytics={{ worksheet_type: 'word-problems', difficulty: `grade${settings.grade}` }}
            controls={<ToolbarSelect id="grade" label={t('wordProblems.gradeLabel')} value={settings.grade}
                options={WORD_GRADES.map(grade => ({ value: grade, label: t(`wordProblems.grades.grade${grade}`) }))}
                onChange={grade => update({ grade })} />}
            count={problems.length}
            onRefresh={regenerate}
            showAnswers={showAnswers}
            onToggleAnswers={() => setShowAnswers(!showAnswers)}
        >
            <WorksheetDocument title={t('wordProblems.worksheetTitle')} instruction={t('wordProblems.instruction')}
                items={problems} perPage={4} variant="word" includeAnswers={showAnswers}
                renderPage={(pageItems, answers, offset) => (
                    <div className="worksheet-grid">
                        {pageItems.map((problem, index) => (
                            <div key={problem.id} dir="inherit" className="worksheet-problem worksheet-numbered relative">
                                <div className="flex gap-4">
                                    <div className="bg-slate-100 text-slate-600 font-bold w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                                        {offset + index + 1}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xl font-medium leading-relaxed mb-6">{problem.question}</p>
                                        <div className="flex items-end gap-4">
                                            <span className="font-bold text-slate-600">{t('wordProblems.exercise')}</span>
                                            <div className="flex h-8 min-w-0 flex-1 items-end justify-center border-b-2 border-slate-200 border-dashed">
                                                {answers && <span dir="ltr" className="whitespace-nowrap font-bold text-red-600">{problem.expression}</span>}
                                            </div>
                                            <span className="font-bold text-slate-600">{t('wordProblems.answer')}</span>
                                            <div className="flex h-8 w-24 items-end justify-center border-b-2 border-slate-200 border-dashed">
                                                {answers && <span className="text-xl font-bold text-red-600">{notation.number(problem.answer)}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            />

            <ContentSection
                title={t('wordProblems.content.title')}
                description={t('wordProblems.content.description')}
                features={t.raw('wordProblems.content.features') as string[]}
                benefits={[
                    {
                        title: t('wordProblems.content.benefits.mathThinking.title'),
                        text: t('wordProblems.content.benefits.mathThinking.text')
                    },
                    {
                        title: t('wordProblems.content.benefits.readingComprehension.title'),
                        text: t('wordProblems.content.benefits.readingComprehension.text')
                    }
                ]}
                tips={t.raw('wordProblems.content.tips') as string[]}
            />
        </WorksheetWorkspace>
    );
}
