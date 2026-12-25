import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { DailyChallenge } from '@/components/landing/DailyChallenge';
import { FaqSection, ItemList, LandingPage, LinkGrid, Section } from '@/components/landing/Landing';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { worksheetNames } from '@/lib/landing/workbooks';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale }> };
const PATH = '/daily';

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return landingMetadata(locale, PATH, getLandingCopy(locale, 'activities').daily);
}

export default async function DailyPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);
    const copy = getLandingCopy(locale, 'activities').daily;
    const t = await getTranslations({ locale, namespace: 'landing' });
    const nav = await getTranslations({ locale, namespace: 'common.nav' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: copy.name, path: PATH }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path: PATH, name: copy.title, description: copy.metaDescription, type: 'Quiz', grades: [1, 6], teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <div className="mt-6 max-w-3xl">
                <ExtraClientMessages locale={locale} paths={['landing.activities.daily', 'landing.sheet']}>
                    <DailyChallenge names={worksheetNames(getLandingCopy(locale, 'worksheets'))} />
                </ExtraClientMessages>
            </div>
            <Section title={t('activities.how')}><ItemList items={copy.steps} ordered /></Section>
            <FaqSection title={t('page.faq')} faqs={copy.faqs} />
            <Section title={t('activities.home.title')}>
                <LinkGrid source="daily" links={[{ href: '/workbook', label: nav('workbooks') }, { href: '/printables', label: nav('printables') }, { href: '/play', label: nav('games') }]} />
            </Section>
        </LandingPage>
    );
}
