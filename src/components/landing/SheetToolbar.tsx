'use client';

import type { ReactNode } from 'react';
import { ListChecks, Printer, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';

const secondary = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-bold text-slate-700 hover:bg-slate-50';

export function SheetToolbar({ onRefresh, answers, onAnswers, children }: {
    onRefresh?: () => void;
    answers?: boolean;
    onAnswers?: (value: boolean) => void;
    children?: ReactNode;
}) {
    const t = useTranslations('landing.page');
    return (
        <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-700 px-6 py-2 font-bold text-white hover:bg-orange-800">
                <Printer size={18} aria-hidden="true" />{t('print')}
            </button>
            {onRefresh && <button type="button" onClick={onRefresh} className={secondary}><RefreshCw size={18} aria-hidden="true" />{t('newExercises')}</button>}
            {onAnswers && (
                <button type="button" onClick={() => onAnswers(!answers)} className={secondary}>
                    <ListChecks size={18} aria-hidden="true" />{answers ? t('hideAnswers') : t('showAnswers')}
                </button>
            )}
            {children}
        </div>
    );
}
