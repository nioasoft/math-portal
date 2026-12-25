import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExtraClientMessages } from '@/components/ExtraClientMessages';
import { LandingPage, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import { WorkbookSheet } from '@/components/landing/WorkbookSheet';
import type { Locale } from '@/i18n/config';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { WORKBOOK_GRADES, WORKBOOK_MESSAGES, WORKBOOK_TOPICS, workbookSlug, worksheetNames } from '@/lib/landing/workbooks';
import { buildLearningResourceJsonLd } from '@/lib/structuredData';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => WORKBOOK_GRADES.map((grade) => ({ slug: workbookSlug(grade) }));

const gradeOf = (slug: string) => WORKBOOK_GRADES.find((grade) => workbookSlug(grade) === slug);

export async function generateMetadata({ params }: Props) {
    const { locale, slug } = await params;
    const grade = gradeOf(slug);
    return grade ? landingMetadata(locale, `/workbook/${slug}`, getLandingCopy(locale, 'activities').workbooks.grades[grade]) : {};
}

export default async function WorkbookPage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);
    const grade = gradeOf(slug);
    if (!grade) notFound();

    const { hub, grades } = getLandingCopy(locale, 'activities').workbooks;
    const copy = grades[grade];
    const names = worksheetNames(getLandingCopy(locale, 'worksheets'));
    const t = await getTranslations({ locale, namespace: 'landing' });
    const nav = await getTranslations({ locale, namespace: 'common.nav' });
    const meta = await getTranslations({ locale, namespace: 'meta.breadcrumb' });
    const gradeNames = await getTranslations({ locale, namespace: 'common.grades' });
    const path = `/workbook/${slug}`;

    return (
        <LandingPage
            locale={locale} title={copy.title} answer={copy.answer}
            crumbs={[{ label: meta('home'), path: '/' }, { label: hub.name, path: '/workbook' }, { label: copy.name, path }]}
            jsonLd={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Workbook', grades: [grade, grade], teaches: copy.name, dateModified: LANDING_UPDATED })}
        >
            <div className="mt-8">
                <ExtraClientMessages locale={locale} paths={WORKBOOK_MESSAGES}>
                    <WorkbookSheet grade={grade} names={names} />
                </ExtraClientMessages>
            </div>
            <Section title={t('page.tip')}><Prose>{copy.tip}</Prose></Section>
            <Section title={t('activities.sections')}>
                <LinkGrid source="workbook" links={WORKBOOK_TOPICS[grade].map((topic) => ({ href: `/worksheet/${topic}`, label: names[topic] }))} />
            </Section>
            <Section title={t('activities.otherGrades')}>
                <LinkGrid source="workbook" links={[
                    ...WORKBOOK_GRADES.filter((other) => other !== grade).map((other) => ({ href: `/workbook/${workbookSlug(other)}`, label: grades[other].name })),
                    { href: '/workbook', label: t('activities.buildOwn') },
                    { href: '/daily', label: nav('daily') },
                    { href: '/printables', label: nav('printables') },
                    { href: `/grade/${grade}`, label: gradeNames(`grade${grade}`) },
                ]} />
            </Section>
        </LandingPage>
    );
}
