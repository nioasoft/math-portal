import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { PlayHub } from '@/components/landing/PlayHub';
import type { Locale } from '@/i18n/config';
import { GRADE_IDS } from '@/lib/curriculum';
import { getLandingCopy } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { worksheetTopicsForGrade } from '@/lib/landing/worksheets';

type Props = { params: Promise<{ locale: Locale; grade: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GRADE_IDS.map((grade) => ({ grade }));

export async function generateMetadata({ params }: Props) {
    const { locale, grade } = await params;
    const copy = getLandingCopy(locale, 'play').grade[grade];
    return copy ? landingMetadata(locale, `/play/grade/${grade}`, copy) : {};
}

export default async function GradeGamesPage({ params }: Props) {
    const { locale, grade } = await params;
    setRequestLocale(locale);
    const copy = getLandingCopy(locale, 'play').grade[grade];
    if (!copy) notFound();
    const level = Number(grade);
    return <PlayHub locale={locale} path={`/play/grade/${grade}`} copy={copy} grades={[level, level]} worksheets={worksheetTopicsForGrade(level).map((topic) => topic.slug)} />;
}
