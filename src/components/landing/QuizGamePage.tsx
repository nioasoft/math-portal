import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/JsonLd';
import { getLandingCopy } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import type { WorksheetSlug } from '@/lib/landing/exercises';
import type { PlayTopic } from '@/lib/landing/hubs';
import { buildBreadcrumbJsonLd, buildLearningResourceJsonLd } from '@/lib/structuredData';
import { FaqSection, ItemList, LinkGrid, Prose, Section } from './Landing';

const QUIZZES = {
    math: { meta: 'playMath', grades: [1, 4], topics: ['addition', 'subtraction', 'multiplication', 'division'], worksheets: ['addition-within-20', 'multiplication-facts', 'division-facts'] },
    fractions: { meta: 'playFractions', grades: [3, 6], topics: ['fractions'], worksheets: ['adding-fractions-same-denominator', 'adding-fractions-different-denominators', 'comparing-fractions'] },
    percentage: { meta: 'playPercentage', grades: [5, 6], topics: ['decimals-percentages'], worksheets: ['percent-of-a-number', 'fractions-decimals-percents'] },
} as const satisfies Record<string, { meta: string; grades: readonly [number, number]; topics: readonly PlayTopic[]; worksheets: readonly WorksheetSlug[] }>;

type Quiz = keyof typeof QUIZZES;

export async function quizMetadata(locale: Locale, quiz: Quiz) {
    const t = await getTranslations({ locale, namespace: `meta.pages.${QUIZZES[quiz].meta}` });
    return landingMetadata(locale, `/play/${quiz}`, { metaTitle: t('title'), metaDescription: t('description') });
}

/** Explains the quiz below the game, which on its own is a full-screen client component. */
export async function QuizGamePage({ locale, quiz, children }: { locale: Locale; quiz: Quiz; children: ReactNode }) {
    setRequestLocale(locale);
    const { meta: metaKey, grades, topics, worksheets } = QUIZZES[quiz];
    const play = getLandingCopy(locale, 'play');
    const sheets = getLandingCopy(locale, 'worksheets');
    const copy = play.quiz[quiz];
    const t = await getTranslations({ locale, namespace: 'landing' });
    const meta = await getTranslations({ locale, namespace: 'meta' });
    const name = meta(`pages.${metaKey}.title`);
    const path = `/play/${quiz}`;

    return (
        <>
            <JsonLd data={buildBreadcrumbJsonLd(locale, [{ label: meta('breadcrumb.home'), path: '/' }, { label: meta('breadcrumb.play'), path: '/play' }, { label: name, path }])} />
            <JsonLd data={buildLearningResourceJsonLd({ locale, path, name, description: meta(`pages.${metaKey}.description`), type: 'Game', grades, teaches: name })} />
            {children}
            <div className="bg-[#fffbf5] pb-16">
                <div className="container-custom">
                    <Section title={name}><Prose>{copy.answer}</Prose></Section>
                    <Section title={t('play.howToPlay')}><ItemList items={copy.howToPlay} ordered /></Section>
                    <Section title={t('play.skills')}><ItemList items={copy.skills} /></Section>
                    <FaqSection title={t('page.faq')} faqs={copy.faqs} />
                    <Section title={t('play.worksheets')}>
                        <LinkGrid source="quiz" links={[
                            ...worksheets.map((slug) => ({ href: `/worksheet/${slug}`, label: sheets[slug].name })),
                            ...topics.map((id) => ({ href: `/play/topic/${id}`, label: play.topic[id].name })),
                        ]} />
                    </Section>
                </div>
            </div>
            <Footer />
        </>
    );
}
