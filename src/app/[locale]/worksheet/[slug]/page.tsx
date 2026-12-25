import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { GameCard } from '@/components/games3d/GameCard';
import { getGameCards } from '@/components/games3d/gameCards';
import { FaqSection, ItemList, LandingPage, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import { ReadySheet } from '@/components/landing/ReadySheet';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { findWorksheetTopic, WORKSHEET_SLUGS, WORKSHEET_TOPICS, worksheetTopicsForGrade } from '@/lib/landing/worksheets';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => WORKSHEET_SLUGS.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props) {
    const { locale, slug } = await params;
    const topic = findWorksheetTopic(slug);
    return topic ? landingMetadata(locale, `/worksheet/${slug}`, getLandingCopy(locale, 'worksheets')[topic.slug]) : {};
}

export default async function ReadyWorksheetPage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);
    const topic = findWorksheetTopic(slug);
    if (!topic) notFound();

    const all = getLandingCopy(locale, 'worksheets');
    const copy = all[topic.slug];
    const t = await getTranslations({ locale, namespace: 'landing.page' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const grades = await getTranslations({ locale, namespace: 'common.grades' });
    const cards = await getGameCards(locale);
    const games = topic.games.flatMap((id) => cards.find((card) => card.id === id) ?? []);
    const path = `/worksheet/${slug}`;
    const index = WORKSHEET_TOPICS.indexOf(topic);
    const neighbours = ([['previous', index - 1], ['next', index + 1]] as const).flatMap(([key, at]) => {
        const neighbour = WORKSHEET_TOPICS[at];
        return neighbour ? [{ href: `/worksheet/${neighbour.slug}`, label: `${t(key)}: ${all[neighbour.slug].name}` }] : [];
    });
    const sameGrade = worksheetTopicsForGrade(topic.grade).filter((other) => other !== topic)
        .map((other) => ({ href: `/worksheet/${other.slug}`, label: all[other.slug].name }));

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[
                { label: meta('home'), path: '/' },
                { label: t('breadcrumb'), path: '/worksheet' },
                { label: grades(`grade${topic.grade}`), path: `/grade/${topic.grade}` },
                { label: copy.name, path },
            ]}
            jsonLd={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Worksheet', grades: [topic.grade, topic.grade], teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <div className="mt-8">
                <ExtraClientMessages locale={locale} paths={['landing.page', 'landing.sheet', 'worksheet.print', 'worksheet.document']}>
                    <ReadySheet slug={topic.slug} layout={topic.layout} title={copy.name} />
                </ExtraClientMessages>
            </div>
            <Section title={t('skills')}><ItemList items={copy.skills} /></Section>
            <Section title={t('steps')}><ItemList items={copy.steps} ordered /></Section>
            <Section title={t('example')}><Prose>{copy.example}</Prose></Section>
            <Section title={t('mistakes')}><ItemList items={copy.mistakes} /></Section>
            <Section title={t('tip')}><Prose>{copy.tip}</Prose></Section>
            <Section title={t('games')}>
                <div className="grid gap-4 sm:grid-cols-3">{games.map((game) => <GameCard key={game.id} game={game} fixedWidth={false} />)}</div>
            </Section>
            <FaqSection title={t('faq')} faqs={copy.faqs} />
            <Section title={t('customize')}>
                <Prose>{t('customizeText')}</Prose>
                <div className="mt-4"><LinkGrid source="worksheet" links={[{ href: topic.generator, label: t('customize') }, { href: `/help/${topic.help}`, label: t('guide') }, ...neighbours]} /></div>
            </Section>
            <Section title={t('moreForGrade')}><LinkGrid source="worksheet" links={sameGrade} /></Section>
        </LandingPage>
    );
}
