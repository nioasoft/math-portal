import { BookMarked, CalendarCheck, Puzzle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { getLandingCopy } from '@/lib/landing/content';
import { workbookSlug, type WorkbookGrade } from '@/lib/landing/workbooks';

const CARDS = [
    { key: 'daily', href: '/daily', Icon: CalendarCheck, style: 'bg-emerald-50 text-emerald-800' },
    { key: 'workbooks', href: '/workbook', Icon: BookMarked, style: 'bg-orange-50 text-orange-800' },
    { key: 'printables', href: '/printables', Icon: Puzzle, style: 'bg-sky-50 text-sky-800' },
] as const;

/** The three things to come back for: a daily challenge, workbooks and activity sheets. */
export async function ActivityCards({ locale, source, grade }: { locale: Locale; source: string; grade?: WorkbookGrade }) {
    const t = await getTranslations({ locale, namespace: 'landing.activities.home' });
    const nav = await getTranslations({ locale, namespace: 'common.nav' });
    const workbook = grade && getLandingCopy(locale, 'activities').workbooks.grades[grade].name;
    return (
        <ul className="grid gap-4 md:grid-cols-3">
            {CARDS.map(({ key, href, Icon, style }) => (
                <li key={key}>
                    <Link href={key === 'workbooks' && grade ? `/workbook/${workbookSlug(grade)}` : href} data-discovery-source={source} data-discovery-target={key} className="flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-orange-400">
                        <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${style}`}><Icon size={26} aria-hidden="true" /></span>
                        <span><b className="block text-lg font-black text-slate-900">{key === 'workbooks' && workbook ? workbook : nav(key)}</b><span className="mt-1 block leading-relaxed text-slate-700">{t(key)}</span></span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
