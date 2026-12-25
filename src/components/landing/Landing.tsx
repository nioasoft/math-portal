import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/config';
import { MathText } from './MathText';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, type Crumb } from '@/lib/structuredData';
import type { Faq } from '@/lib/landing/content';

/** Server-rendered building blocks shared by the landing pages. */

export function LandingPage({ locale, crumbs, title, answer, jsonLd, children }: {
    locale: Locale;
    crumbs: Crumb[];
    title: string;
    answer: string;
    jsonLd?: object;
    children: ReactNode;
}) {
    setRequestLocale(locale);
    return (
        <div className="flex min-h-screen flex-col bg-[#fffbf5]">
            <JsonLd data={buildBreadcrumbJsonLd(locale, crumbs)} />
            {jsonLd && <JsonLd data={jsonLd} />}
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 pb-16 pt-6">
                <div className="container-custom">
                    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                        {crumbs.map((crumb, index) => (
                            <li key={crumb.path} className="flex items-center gap-1.5">
                                {index > 0 && <ChevronLeft size={14} aria-hidden="true" className="ltr:-scale-x-100" />}
                                {index === crumbs.length - 1
                                    ? <span aria-current="page" className="font-semibold text-slate-900">{crumb.label}</span>
                                    : <Link href={crumb.path} className="inline-flex min-h-8 items-center hover:text-orange-800 hover:underline">{crumb.label}</Link>}
                            </li>
                        ))}
                    </ol>
                    <h1 className="mt-4 max-w-4xl text-balance text-3xl font-black leading-tight text-slate-900 sm:text-4xl">{title}</h1>
                    <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-700"><MathText>{answer}</MathText></p>
                    {children}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
    return (
        <section className={`mt-12 ${className}`}>
            <h2 className="mb-4 text-2xl font-black text-slate-900">{title}</h2>
            {children}
        </section>
    );
}

/** Running text set to a comfortable measure. */
export function Prose({ children }: { children: string }) {
    return <p className="max-w-3xl text-lg leading-relaxed text-slate-700"><MathText>{children}</MathText></p>;
}

export function ItemList({ items, ordered = false }: { items: readonly string[]; ordered?: boolean }) {
    const Tag = ordered ? 'ol' : 'ul';
    return (
        <Tag className={`max-w-3xl space-y-3 ps-6 text-lg leading-relaxed text-slate-700 marker:font-bold marker:text-orange-700 ${ordered ? 'list-decimal' : 'list-disc'}`}>
            {items.map((item) => <li key={item} className="ps-1"><MathText>{item}</MathText></li>)}
        </Tag>
    );
}

export function FaqSection({ title, faqs }: { title: string; faqs: readonly Faq[] }) {
    return (
        <Section title={title}>
            <JsonLd data={buildFaqJsonLd([...faqs])} />
            <dl className="max-w-3xl space-y-6">
                {faqs.map((faq) => (
                    <div key={faq.q}>
                        <dt className="text-lg font-bold text-slate-900"><MathText>{faq.q}</MathText></dt>
                        <dd className="mt-1 leading-relaxed text-slate-700"><MathText>{faq.a}</MathText></dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}

export interface LinkItem { href: string; label: string }

export function LinkGrid({ links, source }: { links: readonly LinkItem[]; source: string }) {
    return (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
                <li key={link.href}>
                    <Link href={link.href} data-discovery-source={source} data-discovery-target={link.href}
                        className="flex h-full min-h-14 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-800 hover:border-orange-400 hover:text-orange-800">
                        {link.label}
                        <ChevronLeft size={18} aria-hidden="true" className="shrink-0 text-orange-700 ltr:-scale-x-100" />
                    </Link>
                </li>
            ))}
        </ul>
    );
}
