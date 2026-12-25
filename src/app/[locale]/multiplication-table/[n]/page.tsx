import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { FaqSection, ItemList, LandingPage, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import { TimesTableQuiz } from '@/components/landing/TimesTableQuiz';
import { TimesTableSheet } from '@/components/landing/TimesTableSheet';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { chartSize, TIMES_TABLES } from '@/lib/landing/hubs';
import { landingMetadata } from '@/lib/landing/metadata';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale; n: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TIMES_TABLES.map((n) => ({ n: String(n) }));

const findTable = (n: string) => TIMES_TABLES.find((table) => String(table) === n);

export async function generateMetadata({ params }: Props) {
    const { locale, n } = await params;
    const table = findTable(n);
    return table ? landingMetadata(locale, `/multiplication-table/${n}`, getLandingCopy(locale, 'tables')[table]) : {};
}

export default async function TimesTablePage({ params }: Props) {
    const { locale, n } = await params;
    setRequestLocale(locale);
    const table = findTable(n);
    if (!table) notFound();
    const all = getLandingCopy(locale, 'tables');
    const copy = all[table];
    const t = await getTranslations({ locale, namespace: 'landing' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const path = `/multiplication-table/${n}`;

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: all.hub.name, path: '/multiplication-table' }, { label: copy.name, path }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Reference', grades: [2, 4], teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <ExtraClientMessages locale={locale} paths={['landing.page', 'landing.sheet', 'landing.tables', 'worksheet.print', 'worksheet.document']}>
                <div className="mt-8"><TimesTableSheet table={table} size={chartSize(locale)} title={copy.name} /></div>
                <Section title={t('tables.quiz')}>
                    <Prose>{t('tables.quizIntro')}</Prose>
                    <div className="mt-4 max-w-3xl"><TimesTableQuiz table={table} /></div>
                </Section>
            </ExtraClientMessages>
            <Section title={t('tables.tricks')}><ItemList items={copy.tricks} /></Section>
            <Section title={t('tables.mistake')}><Prose>{copy.mistake}</Prose></Section>
            <FaqSection title={t('page.faq')} faqs={copy.faqs} />
            <Section title={t('tables.all')}>
                <LinkGrid source="times-table" links={[
                    { href: '/multiplication-table', label: all.hub.name },
                    ...TIMES_TABLES.filter((other) => other !== table).map((other) => ({ href: `/multiplication-table/${other}`, label: all[other].name })),
                ]} />
            </Section>
        </LandingPage>
    );
}
