import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { getLandingCopy } from '@/lib/landing/content';
import { worksheetTopicsForGrade } from '@/lib/landing/worksheets';

/** Ready-made worksheets grouped by grade. `limit` shortens each group for the home page. */
export async function WorksheetIndex({ locale, limit, source }: { locale: Locale; limit?: number; source: string }) {
    const common = await getTranslations({ locale, namespace: 'common.grades' });
    const copy = getLandingCopy(locale, 'worksheets');
    return (
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {([1, 2, 3, 4, 5, 6] as const).map((grade) => (
                <div key={grade}>
                    <h3 className="mb-2 border-b-2 border-orange-300 pb-2 text-lg font-black text-slate-900">
                        <Link href={`/grade/${grade}`} className="hover:text-orange-800">{common(`grade${grade}`)}</Link>
                    </h3>
                    <ul>
                        {worksheetTopicsForGrade(grade).slice(0, limit).map((topic) => (
                            <li key={topic.slug}>
                                <Link href={`/worksheet/${topic.slug}`} data-discovery-source={source} data-discovery-target={topic.slug}
                                    className="flex min-h-10 items-center py-1.5 text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-orange-800 hover:decoration-orange-700">
                                    {copy[topic.slug].name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
