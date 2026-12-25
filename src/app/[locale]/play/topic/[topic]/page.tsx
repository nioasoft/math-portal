import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { PlayHub } from '@/components/landing/PlayHub';
import type { Locale } from '@/i18n/config';
import { getLandingCopy } from '@/lib/landing/content';
import { PLAY_TOPIC_GRADES, PLAY_TOPIC_IDS, PLAY_TOPIC_WORKSHEETS, PLAY_TOPICS } from '@/lib/landing/hubs';
import { landingMetadata } from '@/lib/landing/metadata';

type Props = { params: Promise<{ locale: Locale; topic: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PLAY_TOPIC_IDS.map((topic) => ({ topic }));

const findTopic = (value: string) => PLAY_TOPIC_IDS.find((id) => id === value);

export async function generateMetadata({ params }: Props) {
    const { locale, topic } = await params;
    const id = findTopic(topic);
    return id ? landingMetadata(locale, `/play/topic/${id}`, getLandingCopy(locale, 'play').topic[id]) : {};
}

export default async function TopicGamesPage({ params }: Props) {
    const { locale, topic } = await params;
    setRequestLocale(locale);
    const id = findTopic(topic);
    if (!id) notFound();
    return (
        <PlayHub locale={locale} path={`/play/topic/${id}`} copy={getLandingCopy(locale, 'play').topic[id]}
            gameIds={PLAY_TOPICS[id]} worksheets={PLAY_TOPIC_WORKSHEETS[id]} grades={PLAY_TOPIC_GRADES[id]} />
    );
}
