import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { GameCard } from '@/components/games3d/GameCard';
import { getGameCards } from '@/components/games3d/gameCards';
import { getLandingCopy, LANDING_UPDATED, type PlayHubCopy } from '@/lib/landing/content';
import type { WorksheetSlug } from '@/lib/landing/exercises';
import { PLAY_TOPIC_IDS } from '@/lib/landing/hubs';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';
import { FaqSection, LandingPage, LinkGrid, Prose, Section } from './Landing';

/** Games collected by grade or by topic. */
export async function PlayHub({ locale, path, copy, gameIds, worksheets, grades }: {
    locale: Locale;
    path: string;
    copy: PlayHubCopy;
    /** Omitted on grade pages: every game whose range covers the grade is listed. */
    gameIds?: readonly string[];
    worksheets: readonly WorksheetSlug[];
    grades: readonly [number, number];
}) {
    const t = await getTranslations({ locale, namespace: 'landing' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const cards = await getGameCards(locale);
    const games = gameIds
        ? gameIds.flatMap((id) => cards.find((card) => card.id === id) ?? [])
        : cards.filter((card) => card.grades[0] <= grades[0] && grades[0] <= card.grades[1]);
    const play = getLandingCopy(locale, 'play');
    const sheets = getLandingCopy(locale, 'worksheets');

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: meta('play'), path: '/play' }, { label: copy.name, path }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Game', grades, teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {games.map((game) => <GameCard key={game.id} game={game} fixedWidth={false} />)}
            </div>
            <div className="mt-10"><Prose>{copy.body}</Prose></div>
            <Section title={t('play.worksheets')}>
                <LinkGrid source="play-hub" links={worksheets.map((slug) => ({ href: `/worksheet/${slug}`, label: sheets[slug].name }))} />
            </Section>
            <FaqSection title={t('page.faq')} faqs={copy.faqs} />
            <PlayHubLinks locale={locale} exclude={path} play={play} />
        </LandingPage>
    );
}

/** Cross-links to every other games hub. */
export async function PlayHubLinks({ locale, exclude, play = getLandingCopy(locale, 'play') }: {
    locale: Locale;
    exclude?: string;
    play?: ReturnType<typeof getLandingCopy<'play'>>;
}) {
    const t = await getTranslations({ locale, namespace: 'landing.play' });
    const byTopic = PLAY_TOPIC_IDS.map((id) => ({ href: `/play/topic/${id}`, label: play.topic[id].name }));
    const byGrade = ['1', '2', '3', '4', '5', '6'].map((id) => ({ href: `/play/grade/${id}`, label: play.grade[id].name }));
    return (
        <>
            <Section title={t('byTopic')}><LinkGrid source="play-hub" links={byTopic.filter((link) => link.href !== exclude)} /></Section>
            <Section title={t('byGrade')}><LinkGrid source="play-hub" links={byGrade.filter((link) => link.href !== exclude)} /></Section>
        </>
    );
}
