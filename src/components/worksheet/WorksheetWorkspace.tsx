'use client';

import type { ReactNode } from 'react';
import { Printer, RefreshCw, ArrowLeft, Eye, EyeOff, HelpCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import type { PrintEventParams } from '@/lib/analytics';
import { useWorksheetPrint } from '@/lib/useWorksheetPrint';
import { WorksheetActionBar } from './WorksheetActionBar';

interface WorksheetWorkspaceProps {
    title: string;
    /** Key under `meta.breadcrumb` for the current page. */
    breadcrumb: string;
    helpHref: string;
    analytics: PrintEventParams;
    count: number;
    onRefresh: () => void;
    showAnswers: boolean;
    onToggleAnswers: () => void;
    /** Selects and tabs that change what is generated. */
    controls?: ReactNode;
    /** What the current settings guarantee about the exercises. */
    note?: string;
    children: ReactNode;
}

/** Toolbar, breadcrumbs and status shared by every generator; `children` are the sheet and the article. */
export function WorksheetWorkspace({ title, breadcrumb, helpHref, analytics, count, onRefresh, showAnswers, onToggleAnswers, controls, note, children }: WorksheetWorkspaceProps): React.ReactElement {
    const t = useTranslations('worksheet');
    const metaT = useTranslations('meta');
    const { onPrint, printing, printError } = useWorksheetPrint(analytics);

    return (
        <div className="worksheet-workspace min-h-screen bg-slate-100 text-slate-900 pb-20 print:bg-white">
            <div className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden shadow-sm">
                <div className="container-custom py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/worksheet" aria-label={metaT('breadcrumb.worksheets')} className="bg-slate-100 p-2 rounded-lg hover:bg-slate-200 transition">
                            <ArrowLeft size={20} className="rtl:rotate-180" />
                        </Link>
                        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
                    </div>

                    {/* Settings sit under the title on phones and on a row of their own on desktops. */}
                    {controls && <div className="flex w-full flex-wrap items-center gap-2 sm:gap-3 lg:order-last">{controls}</div>}

                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-1 sm:gap-3 lg:justify-end">
                        <button
                            onClick={onRefresh}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex flex-1 lg:flex-none whitespace-nowrap items-center justify-center gap-2 hover:bg-blue-700 transition shadow-sm"
                        >
                            <RefreshCw size={16} aria-hidden="true" />
                            <span>{t('controls.refresh')}</span>
                        </button>
                        <button
                            onClick={onToggleAnswers}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex flex-1 lg:flex-none whitespace-nowrap items-center justify-center gap-2 transition shadow-sm border ${showAnswers ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                            aria-pressed={showAnswers}
                        >
                            {showAnswers ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                            <span>{showAnswers ? t('controls.hideAnswers') : t('controls.showAnswers')}</span>
                        </button>
                    </div>

                    <Link
                        href={helpHref}
                        className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-emerald-200 transition shadow-sm"
                    >
                        <HelpCircle size={16} aria-hidden="true" />
                        <span>{t('controls.helpForParents')}</span>
                    </Link>
                    <button
                        onClick={onPrint}
                        disabled={printing || count === 0}
                        className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition shadow-sm"
                    >
                        <Printer size={16} aria-hidden="true" />
                        <span>{t('controls.print')}</span>
                    </button>
                </div>
            </div>

            {printError && <p role="alert" className="container-custom py-3 text-red-700 print:hidden">{t('document.printError')}</p>}
            <div className="container-custom py-3 print:hidden">
                <Breadcrumb
                    items={[
                        { label: metaT('breadcrumb.home'), href: '/' },
                        { label: metaT('breadcrumb.worksheets'), href: '/worksheet' },
                        { label: metaT(`breadcrumb.${breadcrumb}`) },
                    ]}
                />
            </div>

            {note && <p className="container-custom mt-4 text-sm text-slate-700 print:hidden" aria-live="polite">{note}</p>}
            <WorksheetActionBar count={count} onRefresh={onRefresh} />
            {children}
        </div>
    );
}

interface ToolbarSelectProps<T extends string> {
    label: string;
    value: T;
    options: readonly { value: T; label: string }[];
    onChange: (value: T) => void;
    /** Keep the label for assistive technology only, where the options speak for themselves. */
    hideLabel?: boolean;
    id: string;
}

export function ToolbarSelect<T extends string>({ label, value, options, onChange, hideLabel, id }: ToolbarSelectProps<T>): React.ReactElement {
    return (
        <div className="flex w-full min-w-0 items-center gap-2 bg-slate-50 border border-slate-200 px-1.5 py-1 rounded-lg sm:w-auto sm:max-w-full">
            <span className={hideLabel ? 'sr-only' : 'shrink-0 text-xs text-slate-600 ms-2'} id={`${id}-label`}>{label}</span>
            <select
                className="min-w-0 flex-1 bg-transparent text-sm font-medium px-2 py-1 cursor-pointer"
                value={value}
                onChange={event => onChange(event.target.value as T)}
                aria-labelledby={`${id}-label`}
            >
                {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
        </div>
    );
}

interface ToolbarTabsProps<T extends string> {
    label: string;
    value: T;
    options: readonly { value: T; label: string; icon?: ReactNode }[];
    onChange: (value: T) => void;
}

export function ToolbarTabs<T extends string>({ label, value, options, onChange }: ToolbarTabsProps<T>): React.ReactElement {
    return (
        <div className="flex max-w-full flex-wrap bg-slate-100 p-1 rounded-lg" role="tablist" aria-label={label}>
            {options.map(option => (
                <button
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    role="tab"
                    aria-selected={value === option.value}
                    className={`px-3 py-1 text-sm font-bold rounded-md flex items-center gap-2 transition ${value === option.value ? 'bg-white shadow text-blue-700' : 'text-slate-600'}`}
                >
                    {option.icon}{option.label}
                </button>
            ))}
        </div>
    );
}
