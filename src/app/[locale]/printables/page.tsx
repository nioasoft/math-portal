import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqSection, ItemList, LandingPage, LinkGrid, Section } from '@/components/landing/Landing';
import { PrintableThumbnail } from '@/components/landing/PrintableThumbnail';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { PRINTABLE_GRADES, PRINTABLE_SLUGS } from '@/lib/landing/printables';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale }> };
const PATH = '/printables';

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return landingMetadata(locale, PATH, getLandingCopy(locale, 'activities').printables.hub);
}

export default async function PrintablesPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);
    const { hub, items } = getLandingCopy(locale, 'activities').printables;
    const t = await getTranslations({ locale, namespace: 'landing' });
    const nav = await getTranslations({ locale, namespace: 'common.nav' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const games = await getTranslations({ locale, namespace: 'games3d' });

    return (
        <LandingPage
            locale={locale} title={hub.title} answer={hub.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: hub.name, path: PATH }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path: PATH, name: hub.title, description: hub.metaDescription, type: 'Worksheet', grades: [1, 6], teaches: hub.name, dateModified: LANDING_UPDATED })}
        >
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {PRINTABLE_SLUGS.map((slug) => (
                    <li key={slug}>
                        <Link href={`${PATH}/${slug}`} data-discovery-source="printables" data-discovery-target={slug} className="block h-full overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-orange-400">
                            <PrintableThumbnail slug={slug} locale={locale} />
                            <span className="block p-5">
                                <b className="block text-xl font-black text-slate-900">{items[slug].name}</b>
                                <span className="mt-1 block text-sm font-bold text-slate-600">{games('grades', { from: PRINTABLE_GRADES[slug][0], to: PRINTABLE_GRADES[slug][1] })}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Section title={t('activities.how')}><ItemList items={hub.steps} ordered /></Section>
            <FaqSection title={t('page.faq')} faqs={hub.faqs} />
            <Section title={t('activities.home.title')}>
                <LinkGrid source="printables" links={[{ href: '/workbook', label: nav('workbooks') }, { href: '/daily', label: nav('daily') }, { href: '/multiplication-table', label: getLandingCopy(locale, 'tables').hub.name }]} />
            </Section>
        </LandingPage>
    );
}
