import type { Metadata } from 'next';
import { GRADE_TOPICS, GRADE_IDS, TOPIC_ICONS, TOPIC_HREFS } from '@/lib/curriculum';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Link } from '@/i18n/navigation';
import { ArrowLeft, GraduationCap, Sparkles, Gamepad2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ActivityCards } from '@/components/landing/ActivityCards';
import type { WorkbookGrade } from '@/lib/landing/workbooks';
import { MathText } from '@/components/landing/MathText';
import { JsonLd } from '@/components/JsonLd';
import { FaqSection, ItemList, LinkGrid, Prose, Section } from '@/components/landing/Landing';
import { getLandingCopy, LANDING_UPDATED } from '@/lib/landing/content';
import { landingMetadata } from '@/lib/landing/metadata';
import { worksheetTopicsForGrade } from '@/lib/landing/worksheets';
import { buildBreadcrumbJsonLd, buildLearningResourceJsonLd } from '@/lib/structuredData';
import type { Locale } from '@/i18n/config';
import { GameCard } from '@/components/games3d/GameCard';
import { getGameCards } from '@/components/games3d/gameCards';
import { ScrollRow } from '@/components/games3d/ScrollRow';

export async function generateMetadata({ params }: { params: Promise<{ id: string; locale: Locale }> }): Promise<Metadata> {
    const { id, locale } = await params;
    const copy = getLandingCopy(locale, 'grades')[id];
    return copy ? landingMetadata(locale, `/grade/${id}`, copy) : {};
}

const gradeColors: Record<string, { gradient: string; bg: string; iconBg: string; shadow: string }> = {
    '1': { gradient: 'from-sky-500 to-sky-600', bg: 'bg-sky-50', iconBg: 'bg-sky-100', shadow: 'shadow-sky-200' },
    '2': { gradient: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50', iconBg: 'bg-emerald-100', shadow: 'shadow-emerald-200' },
    '3': { gradient: 'from-violet-500 to-violet-600', bg: 'bg-violet-50', iconBg: 'bg-violet-100', shadow: 'shadow-violet-200' },
    '4': { gradient: 'from-amber-500 to-amber-600', bg: 'bg-amber-50', iconBg: 'bg-amber-100', shadow: 'shadow-amber-200' },
    '5': { gradient: 'from-rose-500 to-rose-600', bg: 'bg-rose-50', iconBg: 'bg-rose-100', shadow: 'shadow-rose-200' },
    '6': { gradient: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-50', iconBg: 'bg-indigo-100', shadow: 'shadow-indigo-200' },
};

export function generateStaticParams() {
    return GRADE_IDS.map((id) => ({
        id: id,
    }));
}

export default async function GradePage({ params }: { params: Promise<{ id: string; locale: Locale }> }) {
    const { id, locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations({ locale, namespace: 'curriculum' });

    const topicIds = GRADE_TOPICS[id];

    if (!topicIds) {
        notFound();
    }

    const gradeTitle = t(`grades.${id}.title`);
    const gradeDescription = t(`grades.${id}.description`);

    // Build topics with translated content
    const topics = topicIds.map(topicId => ({
        id: topicId,
        title: t(`grades.${id}.topics.${topicId}.title`),
        description: t(`grades.${id}.topics.${topicId}.description`),
        icon: TOPIC_ICONS[topicId],
        href: TOPIC_HREFS[topicId],
    }));

    const colors = gradeColors[id] || gradeColors['1'];

    // Games whose grade range covers this grade — the grade pages linked to
    // worksheets only, so there was no path from a grade to its games.
    const tGames = await getTranslations({ locale, namespace: 'games3d' });
    const gradeNum = Number(id);
    const gradeGames = (await getGameCards(locale)).filter(
        (card) => card.grades[0] <= gradeNum && gradeNum <= card.grades[1]
    );

    const path = `/grade/${id}`;
    const copy = getLandingCopy(locale, 'grades')[id];
    const sheets = getLandingCopy(locale, 'worksheets');
    const play = getLandingCopy(locale, 'play');
    const tLanding = await getTranslations({ locale, namespace: 'landing' });

    return (
        <div className="min-h-screen flex flex-col bg-[#fffbf5]">
            <JsonLd data={buildBreadcrumbJsonLd(locale, [{ label: t('grade.breadcrumb.home'), path: '/' }, { label: gradeTitle, path }])} />
            <JsonLd data={buildLearningResourceJsonLd({ locale, path, name: copy.title, description: copy.metaDescription, type: 'Guide', grades: [gradeNum, gradeNum], teaches: gradeDescription, dateModified: LANDING_UPDATED })} />
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="relative py-16 overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-b ${colors.bg} to-[#fffbf5]`}></div>
                    <div className="absolute inset-0 dot-pattern opacity-30"></div>

                    {/* Decorative elements */}
                    <div className={`absolute top-10 right-[10%] w-64 h-64 ${colors.bg} rounded-full blur-3xl opacity-60`}></div>
                    <div className="absolute bottom-0 left-[10%] w-48 h-48 bg-orange-200/20 rounded-full blur-2xl"></div>

                    <div className="container-custom relative z-10">
                        {/* Breadcrumb */}
                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
                            <Link href="/" className="hover:text-orange-600 transition-colors">
                                {t('grade.breadcrumb.home')}
                            </Link>
                            <span>/</span>
                            <span className="text-slate-800 font-medium">{gradeTitle}</span>
                        </div>

                        <div className="flex items-start gap-5">
                            <div className={`w-16 h-16 bg-gradient-to-br ${colors.gradient} rounded-2xl flex items-center justify-center shadow-lg ${colors.shadow} flex-shrink-0`}>
                                <GraduationCap size={32} className="text-white" />
                            </div>
                            <div>
                                <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-sm mb-3">
                                    <Sparkles size={14} className="text-orange-500" />
                                    <span className="text-xs font-bold text-slate-600">
                                        {t('grade.topics.countTemplate', { count: topics.length })}
                                    </span>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-2">{copy.title}</h1>
                                <p className="max-w-3xl text-lg leading-relaxed text-slate-700"><MathText>{copy.answer}</MathText></p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="container-custom">
                    <Section title={tLanding('grade.ready')} className="!mt-0">
                        <LinkGrid source="grade" links={worksheetTopicsForGrade(gradeNum).map((topic) => ({ href: `/worksheet/${topic.slug}`, label: sheets[topic.slug].name }))} />
                    </Section>
                </div>

                <div className="container-custom">
                    <Section title={tLanding('activities.home.title')}>
                        <ActivityCards locale={locale} source="grade" grade={gradeNum as WorkbookGrade} />
                    </Section>
                </div>

                {/* Topics Grid */}
                <section className="py-12">
                    <div className="container-custom">
                        <h2 className="text-2xl font-black text-slate-800 mb-8">
                            {t('grade.topics.sectionTitle')}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {topics.map((topic, index) => (
                                <Link
                                    key={topic.id}
                                    href={topic.href}
                                    className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-orange-200 hover:shadow-xl transition-all group card-lift"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`${colors.iconBg} p-3 rounded-xl group-hover:bg-gradient-to-br group-hover:${colors.gradient} transition-all`}>
                                            <topic.icon size={24} className={`text-slate-600 group-hover:text-white transition-colors`} />
                                        </div>
                                        <ArrowLeft size={20} className="text-slate-300 transition-all group-hover:text-orange-500 ltr:-scale-x-100 group-hover:rtl:-translate-x-1 group-hover:ltr:translate-x-1" />
                                    </div>
                                    <h3 className="font-bold text-lg text-slate-800 mb-2 group-hover:text-orange-600 transition-colors">{topic.title}</h3>
                                    <p className="text-slate-500 text-sm leading-relaxed">{topic.description}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Games for this grade */}
                {gradeGames.length > 0 && (
                    <section className="py-12">
                        <div className="container-custom">
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <h2 className="flex items-center gap-2 text-2xl font-black text-slate-800">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-sm">
                                        <Gamepad2 size={20} className="text-white" />
                                    </span>
                                    {tGames('gradeGamesTitle')}
                                </h2>
                                <Link
                                    href={`/play/grade/${id}`}
                                    className="group flex items-center gap-1 text-sm font-bold text-purple-600 transition-colors hover:text-purple-700"
                                >
                                    {play.grade[id].name}
                                    <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5 ltr:-scale-x-100" />
                                </Link>
                            </div>

                            <ScrollRow className="flex snap-x gap-4 pb-3">
                                {gradeGames.map((card) => (
                                    <GameCard key={card.id} game={card} />
                                ))}
                            </ScrollRow>
                        </div>
                    </section>
                )}

                <div className="container-custom pb-16">
                    <Section title={tLanding('grade.goals')}><ItemList items={copy.goals} /></Section>
                    <Section title={tLanding('grade.routine')}><Prose>{copy.routine}</Prose></Section>
                    <FaqSection title={tLanding('page.faq')} faqs={copy.faqs} />
                </div>

                {/* Other Grades */}
                <section className="py-12 bg-white">
                    <div className="container-custom">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
                            {t('grade.otherGrades')}
                        </h2>
                        <div className="flex flex-wrap justify-center gap-3">
                            {GRADE_IDS.filter((gradeId) => gradeId !== id).map((gradeId) => (
                                <Link
                                    key={gradeId}
                                    href={`/grade/${gradeId}`}
                                    className="px-5 py-2.5 bg-slate-50 rounded-full border border-slate-100 text-slate-600 font-bold hover:bg-orange-50 hover:border-orange-200 hover:text-orange-700 transition-all"
                                >
                                    {t(`grades.${gradeId}.title`)}
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
