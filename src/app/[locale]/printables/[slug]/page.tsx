import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { ActivitySheet } from '@/components/landing/ActivitySheet';
import { ItemList, LandingPage, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { PRINTABLE_GRADES, PRINTABLE_SLUGS } from '@/lib/landing/printables';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PRINTABLE_SLUGS.map((slug) => ({ slug }));

const find = (slug: string) => PRINTABLE_SLUGS.find((known) => known === slug);

export async function generateMetadata({ params }: Props) {
    const { locale, slug } = await params;
    const known = find(slug);
    return known ? landingMetadata(locale, `/printables/${slug}`, getLandingCopy(locale, 'activities').printables.items[known]) : {};
}

export default async function PrintablePage({ params }: Props) {
    const { locale, slug: raw } = await params;
    setRequestLocale(locale);
    const slug = find(raw);
    if (!slug) notFound();

    const { hub, items } = getLandingCopy(locale, 'activities').printables;
    const copy = items[slug];
    const t = await getTranslations({ locale, namespace: 'landing' });
    const nav = await getTranslations({ locale, namespace: 'common.nav' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const path = `/printables/${slug}`;

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: hub.name, path: '/printables' }, { label: copy.name, path }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Worksheet', grades: [...PRINTABLE_GRADES[slug]], teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <div className="mt-8">
                <ExtraClientMessages locale={locale} paths={['landing.activities', 'landing.page', 'worksheet.print', 'worksheet.document']}>
                    <ActivitySheet slug={slug} title={copy.name} />
                </ExtraClientMessages>
            </div>
            <Section title={t('activities.how')}><ItemList items={copy.steps} ordered /></Section>
            <Section title={t('page.tip')}><Prose>{copy.tip}</Prose></Section>
            <Section title={t('activities.morePrintables')}>
                <LinkGrid source="printables" links={[
                    ...PRINTABLE_SLUGS.filter((other) => other !== slug).map((other) => ({ href: `/printables/${other}`, label: items[other].name })),
                    { href: '/workbook', label: nav('workbooks') },
                    { href: '/daily', label: nav('daily') },
                ]} />
            </Section>
        </LandingPage>
    );
}
