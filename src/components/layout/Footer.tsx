'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Calculator, BookOpen, Newspaper, GraduationCap, MessageSquare, Gamepad2 } from 'lucide-react';
import { FeedbackModal } from '@/components/FeedbackModal';
import { useTranslations } from 'next-intl';

export function Footer() {
    const t = useTranslations('common');
    const tGames = useTranslations('games3d');
    const tQuiz = useTranslations('games.play.topics');
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const grades = [
        { label: t('grades.grade1'), href: '/grade/1' },
        { label: t('grades.grade2'), href: '/grade/2' },
        { label: t('grades.grade3'), href: '/grade/3' },
        { label: t('grades.grade4'), href: '/grade/4' },
        { label: t('grades.grade5'), href: '/grade/5' },
        { label: t('grades.grade6'), href: '/grade/6' },
    ];

    const topics = [
        { label: t('nav.worksheets'), href: '/worksheet' },
        { label: t('nav.workbooks'), href: '/workbook' },
        { label: t('nav.printables'), href: '/printables' },
        { label: t('footer.timesTables'), href: '/multiplication-table' },
        { label: t('footer.addSubtract'), href: '/worksheet/math' },
        { label: t('footer.fractions'), href: '/fractions' },
        { label: t('footer.percentage'), href: '/percentage' },
        { label: t('footer.geometry'), href: '/geometry' },
        { label: t('footer.units'), href: '/units' },
    ];

    // Games get their own column: the Quick Links / Topics columns were
    // worksheet-only, so there was no footer path into the catalog at all.
    const gameLinks = [
        { label: tGames('sectionTitle'), href: '/play' },
        { label: t('nav.daily'), href: '/daily' },
        { label: tQuiz('math.title'), href: '/play/math' },
        { label: tQuiz('fractions.title'), href: '/play/fractions' },
        { label: tQuiz('percentage.title'), href: '/play/percentage' },
    ];

    return (
        <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 mt-auto print:hidden">
            <div className="container-custom">
                {/* Main footer content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2.5 mb-4">
                            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2 rounded-xl text-white">
                                <Calculator size={20} />
                            </div>
                            <span className="text-lg font-black text-white">
                                {t('siteName')}
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-300">
                            {t('footer.description')}
                        </p>
                        <div className="mt-6 space-y-2 text-xs text-slate-400">
                            <div className="flex items-center gap-2">
                                <span className="text-green-400">✓</span>
                                <span>{t('footer.feature1')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-400">✓</span>
                                <span>{t('footer.feature2')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-400">✓</span>
                                <span>{t('footer.feature3')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <BookOpen size={16} className="text-orange-400" />
                            {t('footer.quickNav')}
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link href="/" className="hover:text-orange-400 transition-colors">
                                    {t('footer.home')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/help" className="hover:text-emerald-400 transition-colors">
                                    {t('nav.help')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/blog" className="hover:text-sky-400 transition-colors">
                                    {t('nav.blog')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="hover:text-orange-400 transition-colors">
                                    {t('nav.about')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy" className="hover:text-orange-400 transition-colors">
                                    {t('nav.privacy')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-orange-400 transition-colors">
                                    {t('nav.contact')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/editorial-guidelines" className="hover:text-emerald-400 transition-colors">
                                    {t('nav.editorial')}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Games */}
                    <div>
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <Gamepad2 size={16} className="text-purple-400" />
                            {t('nav.games')}
                        </h3>
                        <ul className="space-y-2 text-sm">
                            {gameLinks.map((game) => (
                                <li key={game.href}>
                                    <Link href={game.href} data-discovery-source="footer" data-discovery-target={game.href === '/play' ? 'games' : `game-${game.href.split('/').pop()}`} className="hover:text-purple-400 transition-colors">
                                        {game.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Grades */}
                    <div>
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <GraduationCap size={16} className="text-orange-400" />
                            {t('footer.byGrade')}
                        </h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            {grades.map((grade) => (
                                <Link
                                    key={grade.href}
                                    href={grade.href}
                                    data-discovery-source="footer" data-discovery-target={`grade-${grade.href.split('/').pop()}`}
                                    className="hover:text-orange-400 transition-colors"
                                >
                                    {grade.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Topics */}
                    <div>
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <Newspaper size={16} className="text-orange-400" />
                            {t('footer.topics')}
                        </h3>
                        <ul className="space-y-2 text-sm">
                            {topics.map((topic) => (
                                <li key={topic.href}>
                                    <Link href={topic.href} data-discovery-source="footer" data-discovery-target={topic.href === '/worksheet' ? 'worksheets' : `worksheet-${topic.href.split('/').pop()?.split('?')[0]}`} className="hover:text-orange-400 transition-colors">
                                        {topic.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Trust Signals */}
                <div className="border-t border-slate-800 pt-8 pb-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <p className="text-sm text-slate-300 leading-relaxed">
                            <strong className="text-slate-300">{t('footer.aboutSite')}</strong> {t('footer.aboutDescription')}
                        </p>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-400">
                    <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsFeedbackOpen(true)}
                            className="flex items-center gap-2 text-slate-400 hover:text-orange-400 transition-colors"
                        >
                            <MessageSquare size={16} />
                            {t('footer.sendFeedback')}
                        </button>
                        <span className="text-slate-700">|</span>
                        <p className="text-slate-400">{t('footer.madeWith')}</p>
                    </div>
                </div>
            </div>

            <FeedbackModal
                isOpen={isFeedbackOpen}
                onClose={() => setIsFeedbackOpen(false)}
            />
        </footer>
    );
}
