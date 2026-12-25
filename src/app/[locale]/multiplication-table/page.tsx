import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { FaqSection, ItemList, LandingPage, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import { TimesTableQuiz } from '@/components/landing/TimesTableQuiz';
import { TimesTableSheet } from '@/components/landing/TimesTableSheet';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { chartSize, PLAY_TOPIC_WORKSHEETS, TIMES_TABLES } from '@/lib/landing/hubs';
import { landingMetadata } from '@/lib/landing/metadata';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale }> };
const PATH = '/multiplication-table';

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return landingMetadata(locale, PATH, getLandingCopy(locale, 'tables').hub);
}

export default async function MultiplicationTablePage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);
    const copy = getLandingCopy(locale, 'tables');
    const worksheets = getLandingCopy(locale, 'worksheets');
    const t = await getTranslations({ locale, namespace: 'landing' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });

    return (
        <LandingPage
            locale={locale} title={copy.hub.title} answer={copy.hub.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: copy.hub.name, path: PATH }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path: PATH, name: copy.hub.title, description: copy.hub.metaDescription, type: 'Reference', grades: [2, 4], teaches: copy.hub.name, dateModified: LANDING_UPDATED })}
        >
            <ExtraClientMessages locale={locale} paths={['landing.page', 'landing.sheet', 'landing.tables', 'worksheet.print', 'worksheet.document']}>
                <div className="mt-8"><TimesTableSheet size={chartSize(locale)} title={copy.hub.name} /></div>
                <Section title={t('tables.quiz')}>
                    <Prose>{t('tables.quizIntro')}</Prose>
                    <div className="mt-4 max-w-3xl"><TimesTableQuiz /></div>
                </Section>
            </ExtraClientMessages>
            <Section title={t('tables.all')}>
                <LinkGrid source="times-table" links={TIMES_TABLES.map((n) => ({ href: `${PATH}/${n}`, label: copy[n].name }))} />
            </Section>
            <Section title={t('tables.howTo')}><ItemList items={copy.hub.howTo} ordered /></Section>
            <FaqSection title={t('page.faq')} faqs={copy.hub.faqs} />
            <Section title={t('play.worksheets')}>
                <LinkGrid source="times-table" links={[
                    ...PLAY_TOPIC_WORKSHEETS.multiplication.map((slug) => ({ href: `/worksheet/${slug}`, label: worksheets[slug].name })),
                    ...(['multiplication-flash-cards', 'multiplication-bingo', 'color-by-answer'] as const).map((slug) => ({ href: `/printables/${slug}`, label: getLandingCopy(locale, 'activities').printables.items[slug].name })),
                    { href: '/play/topic/multiplication', label: getLandingCopy(locale, 'play').topic.multiplication.name },
                    { href: '/help/multiplication', label: t('page.guide') },
                ]} />
            </Section>
        </LandingPage>
    );
}
