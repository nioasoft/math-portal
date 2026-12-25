import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { FaqSection, ItemList, LandingPage, LinkGrid, Section } from '@/components/landing/Landing';
import { WorkbookSheet } from '@/components/landing/WorkbookSheet';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { WORKBOOK_GRADES, WORKBOOK_MESSAGES, workbookSlug, worksheetNames } from '@/lib/landing/workbooks';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale }> };
const PATH = '/workbook';

export async function generateMetadata({ params }: Props) {
    const { locale } = await params;
    return landingMetadata(locale, PATH, getLandingCopy(locale, 'activities').workbooks.hub);
}

export default async function WorkbooksPage({ params }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);
    const { hub, grades } = getLandingCopy(locale, 'activities').workbooks;
    const t = await getTranslations({ locale, namespace: 'landing' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });

    return (
        <LandingPage
            locale={locale} title={hub.title} answer={hub.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: hub.name, path: PATH }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path: PATH, name: hub.title, description: hub.metaDescription, type: 'Workbook', grades: [1, 6], teaches: hub.name, dateModified: LANDING_UPDATED })}
        >
            <Section title={t('activities.readyMade')} className="!mt-8">
                <LinkGrid source="workbook" links={WORKBOOK_GRADES.map((grade) => ({ href: `${PATH}/${workbookSlug(grade)}`, label: grades[grade].name }))} />
            </Section>
            <Section title={t('activities.buildOwn')}>
                <ExtraClientMessages locale={locale} paths={WORKBOOK_MESSAGES}>
                    <WorkbookSheet grade={1} names={worksheetNames(getLandingCopy(locale, 'worksheets'))} custom />
                </ExtraClientMessages>
            </Section>
            <Section title={t('activities.how')}><ItemList items={hub.steps} ordered /></Section>
            <FaqSection title={t('page.faq')} faqs={hub.faqs} />
        </LandingPage>
    );
}
