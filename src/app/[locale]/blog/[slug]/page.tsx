import { getBlogPost, getBlogSlugs, getHelpTopics } from '@/lib/content';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Calendar, Clock, BookOpen, GraduationCap, ArrowLeft } from 'lucide-react';
import { ReadyWorksheetLinks } from '@/components/landing/ReadyWorksheetLinks';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Metadata } from 'next';
import Image from 'next/image';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { defaultLocale, localeConfig, type Locale } from '@/i18n/config';
import { generateAlternates, getOrganizationName, CONTENT_FALLBACK_LOCALE, toHreflang, getLocalizedUrl } from '@/lib/seo';
import { getBlogContentLocales, hasLocalizedBlogContent } from '@/lib/content';
import { isSubstantialBlogPost } from '@/lib/contentQuality';

// Map blog post tags to related help topics
function getRelatedHelpSlugs(tags: string[], content: string): Set<string> {
    const tagMap: Record<string, string[]> = {
        // Hebrew
        'לוח הכפל': ['multiplication', 'division'],
        'כפל': ['multiplication'],
        'חילוק': ['division'],
        'שברים': ['fractions'],
        'אחוזים': ['percentage'],
        'הנדסה': ['geometry'],
        'גיאומטריה': ['geometry'],
        'מדידות': ['units'],
        'המרות': ['units'],
        'בעיות מילוליות': ['word-problems'],
        'סדרות': ['series'],
        'חיבור': ['addition'],
        'חיסור': ['subtraction'],
        'עשרוניים': ['decimals'],
        'פרופורציה': ['ratio'],
        'יחס': ['ratio'],
        // English
        'multiplication': ['multiplication'],
        'division': ['division'],
        'fractions': ['fractions'],
        'percentage': ['percentage'],
        'percentages': ['percentage'],
        'geometry': ['geometry'],
        'units': ['units'],
        'word-problems': ['word-problems'],
        'word problems': ['word-problems'],
        'series': ['series'],
        'addition': ['addition'],
        'subtraction': ['subtraction'],
        'decimals': ['decimals'],
        'ratio': ['ratio'],
        'proportion': ['ratio'],
        'measurements': ['units'],
        'conversions': ['units'],
        'multiplication table': ['multiplication'],
        'long division': ['division'],
        // Arabic
        'ضرب': ['multiplication'],
        'قسمة': ['division'],
        'كسور': ['fractions'],
        'نسب مئوية': ['percentage'],
        'هندسة': ['geometry'],
        'وحدات': ['units'],
        'مسائل كلامية': ['word-problems'],
        'متسلسلات': ['series'],
        'جمع': ['addition'],
        'طرح': ['subtraction'],
        'أعداد عشرية': ['decimals'],
        'نسبة': ['ratio'],
        'تناسب': ['ratio'],
        // German
        'multiplikation': ['multiplication'],
        'brüche': ['fractions'],
        'prozent': ['percentage'],
        'geometrie': ['geometry'],
        'einheiten': ['units'],
        'textaufgaben': ['word-problems'],
        'zahlenreihen': ['series'],
        'subtraktion': ['subtraction'],
        'dezimalzahlen': ['decimals'],
        'verhältnis': ['ratio'],
        // Spanish
        'multiplicación': ['multiplication'],
        'división': ['division'],
        'fracciones': ['fractions'],
        'porcentajes': ['percentage'],
        'geometría': ['geometry'],
        'unidades': ['units'],
        'problemas': ['word-problems'],
        'secuencias': ['series'],
        'suma': ['addition'],
        'resta': ['subtraction'],
        'decimales': ['decimals'],
        'razón': ['ratio'],
        'proporción': ['ratio'],
        // Russian
        'умножение': ['multiplication'],
        'деление': ['division'],
        'дроби': ['fractions'],
        'проценты': ['percentage'],
        'геометрия': ['geometry'],
        'единицы измерения': ['units'],
        'текстовые задачи': ['word-problems'],
        'последовательности': ['series'],
        'сложение': ['addition'],
        'вычитание': ['subtraction'],
        'десятичные дроби': ['decimals'],
        'пропорции': ['ratio'],
        'таблица умножения': ['multiplication'],
    };

    const relatedSlugs = new Set<string>();

    // Match by tags
    tags.forEach(tag => {
        const tagLower = tag.toLowerCase();
        const matches = tagMap[tag] || tagMap[tagLower];
        if (matches) matches.forEach(slug => relatedSlugs.add(slug));
    });

    // Match by content keywords
    Object.entries(tagMap).forEach(([keyword, slugs]) => {
        if (content.includes(keyword)) {
            slugs.forEach(slug => relatedSlugs.add(slug));
        }
    });

    return relatedSlugs;
}

// Map blog post tags to related generator paths for SEO hints
function getRelatedGeneratorPath(tags: string[]): string | null {
    const tagToGenerator: Record<string, string> = {
        // English
        'fractions': '/fractions',
        'percentage': '/percentage',
        'percentages': '/percentage',
        'geometry': '/geometry',
        'decimals': '/decimals',
        'units': '/units',
        'measurements': '/units',
        'conversions': '/units',
        'series': '/series',
        'ratio': '/ratio',
        'proportion': '/ratio',
        'word-problems': '/word-problems',
        'word problems': '/word-problems',
        'multiplication': '/worksheet/math?op=mul&range=100',
        'multiplication table': '/worksheet/math?op=mul&range=100',
        'division': '/worksheet/math?op=div&range=100',
        'long division': '/worksheet/math?op=div&range=100',
        'addition': '/worksheet/math?op=add',
        'subtraction': '/worksheet/math?op=sub',
        // Hebrew
        'שברים': '/fractions',
        'אחוזים': '/percentage',
        'גיאומטריה': '/geometry',
        'הנדסה': '/geometry',
        'עשרוניים': '/decimals',
        'מדידות': '/units',
        'המרות': '/units',
        'סדרות': '/series',
        'יחס': '/ratio',
        'פרופורציה': '/ratio',
        'בעיות מילוליות': '/word-problems',
        'כפל': '/worksheet/math?op=mul&range=100',
        'לוח הכפל': '/worksheet/math?op=mul&range=100',
        'חילוק': '/worksheet/math?op=div&range=100',
        'חיבור': '/worksheet/math?op=add',
        'חיסור': '/worksheet/math?op=sub',
        // Arabic
        'كسور': '/fractions',
        'نسب مئوية': '/percentage',
        'هندسة': '/geometry',
        'أعداد عشرية': '/decimals',
        'وحدات': '/units',
        'متسلسلات': '/series',
        'نسبة': '/ratio',
        'تناسب': '/ratio',
        'مسائل كلامية': '/word-problems',
        'ضرب': '/worksheet/math?op=mul&range=100',
        'قسمة': '/worksheet/math?op=div&range=100',
        'جمع': '/worksheet/math?op=add',
        'طرح': '/worksheet/math?op=sub',
        // German
        'brüche': '/fractions',
        'prozent': '/percentage',
        'geometrie': '/geometry',
        'dezimalzahlen': '/decimals',
        'einheiten': '/units',
        'zahlenreihen': '/series',
        'verhältnis': '/ratio',
        'textaufgaben': '/word-problems',
        'multiplikation': '/worksheet/math?op=mul&range=100',
        'subtraktion': '/worksheet/math?op=sub',
        // Spanish
        'fracciones': '/fractions',
        'porcentajes': '/percentage',
        'geometría': '/geometry',
        'decimales': '/decimals',
        'unidades': '/units',
        'secuencias': '/series',
        'razón': '/ratio',
        'proporción': '/ratio',
        'problemas': '/word-problems',
        'multiplicación': '/worksheet/math?op=mul&range=100',
        'división': '/worksheet/math?op=div&range=100',
        'suma': '/worksheet/math?op=add',
        'resta': '/worksheet/math?op=sub',
        // Russian
        'дроби': '/fractions',
        'проценты': '/percentage',
        'геометрия': '/geometry',
        'десятичные дроби': '/decimals',
        'единицы измерения': '/units',
        'последовательности': '/series',
        'пропорции': '/ratio',
        'текстовые задачи': '/word-problems',
        'умножение': '/worksheet/math?op=mul&range=100',
        'таблица умножения': '/worksheet/math?op=mul&range=100',
        'деление': '/worksheet/math?op=div&range=100',
        'сложение': '/worksheet/math?op=add',
        'вычитание': '/worksheet/math?op=sub',
    };

    for (const tag of tags) {
        const tagLower = tag.toLowerCase();
        if (tagToGenerator[tag]) return tagToGenerator[tag];
        if (tagToGenerator[tagLower]) return tagToGenerator[tagLower];
    }
    return null;
}

/**
 * Extracts FAQ pairs from a post's HTML content for FAQPage JSON-LD.
 * FAQ blocks are authored as `<p><strong>question?</strong> answer</p>`.
 * Keying on a trailing "?" in the bold text is locale-agnostic and excludes
 * worked-example lead-ins (which end with "."), so no per-locale heading is needed.
 */
function extractFaqs(html: string): Array<{ question: string; answer: string }> {
    const faqs: Array<{ question: string; answer: string }> = [];
    // Match a trailing question mark: ASCII "?", Arabic "؟" (U+061F), or the
    // fullwidth Chinese "？" (U+FF1F) used by zh posts.
    const re = /<p>\s*<strong>([^<]*[?؟？])<\/strong>\s*([\s\S]*?)<\/p>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
        const question = m[1].trim();
        const answer = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (question && answer) faqs.push({ question, answer });
    }
    return faqs;
}

type Props = {
    params: Promise<{ locale: string; slug: string }>
}

export async function generateMetadata(
    { params }: Props
): Promise<Metadata> {
    const { locale, slug } = await params;
    const localeKey = locale as Locale;
    const post = await getBlogPost(slug, localeKey);
    if (!post) return {};
    const blogLocales = getBlogContentLocales();
    const hasLocalizedContent = hasLocalizedBlogContent(localeKey);
    const resolvedLocale = hasLocalizedContent ? localeKey : CONTENT_FALLBACK_LOCALE;

    // A page is indexable only when it has localized content AND enough body text.
    // Thin pages stay out of the index (and out of the sitemap) until expanded.
    const isIndexable = hasLocalizedContent && isSubstantialBlogPost(post);

    // hreflang should only list locales whose own version of this slug is itself
    // indexable, so the sitemap, hreflang, and per-page robots all stay consistent.
    const indexableLocales: Locale[] = [];
    for (const loc of blogLocales) {
        if (!hasLocalizedBlogContent(loc)) continue;
        const localePost = await getBlogPost(slug, loc);
        if (localePost && isSubstantialBlogPost(localePost)) {
            indexableLocales.push(loc);
        }
    }
    // If the current locale is indexable it must appear in its own alternates;
    // otherwise fall back to the section locales so the page still cross-links.
    const alternateLocales = indexableLocales.length > 0 ? indexableLocales : blogLocales;

    const baseUrl = 'https://www.tirgul.net';
    const localePath = resolvedLocale !== defaultLocale ? `/${resolvedLocale}` : '';

    // Find related generator for SEO hint to avoid cannibalization
    // Blog posts target informational/long-tail intent
    // while generators target transactional intent
    const relatedGenerator = getRelatedGeneratorPath(post.tags);

    // Construct absolute image URL
    const imageUrl = post.image.startsWith('http')
        ? post.image
        : `${baseUrl}${post.image.startsWith('/') ? '' : '/'}${post.image}`;

    // Build the metadata object
    const metadata: Metadata = {
        title: locale === 'he'
            ? `${post.title} | בלוג תרגול`
            : `${post.title} | Tirgul Blog`,
        description: post.excerpt,
        alternates: generateAlternates(`/blog/${slug}`, localeKey, alternateLocales),
        openGraph: {
            title: post.title,
            description: post.excerpt,
            url: `${baseUrl}${localePath}/blog/${slug}`,
            siteName: resolvedLocale === defaultLocale ? 'תרגול' : 'Tirgul',
            locale: localeConfig[resolvedLocale].locale,
            type: 'article',
            publishedTime: post.date.includes('/')
                ? post.date.split('/').reverse().join('-')
                : post.date,
            images: [
                {
                    url: imageUrl,
                    width: 1200,
                    height: 675,
                    alt: post.imageAlt ?? post.title,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.excerpt,
            images: [imageUrl],
        },
        robots: isIndexable ? undefined : {
            index: false,
            follow: true,
        },
    };

    // Add related generator hint if found
    if (relatedGenerator) {
        metadata.other = {
            'x-related-generator': `${baseUrl}${localePath}${relatedGenerator}`,
        };
    }

    return metadata;
}

export async function generateStaticParams() {
    const slugs = await getBlogSlugs();
    const locales = getBlogContentLocales();
    const params = [];

    // Generate params for all locales
    for (const locale of locales) {
        for (const slug of slugs) {
            params.push({ locale, slug });
        }
    }

    return params;
}

export default async function BlogPostPage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);

    const post = await getBlogPost(slug, locale as Locale);
    const t = await getTranslations({ locale, namespace: 'meta' });
    const commonT = await getTranslations({ locale, namespace: 'common' });

    if (!post) {
        notFound();
    }

    const relatedSlugs = getRelatedHelpSlugs(post.tags, post.content);
    const relatedTopics = (await getHelpTopics(locale as Locale)).filter((topic) => relatedSlugs.has(topic.slug)).slice(0, 3);

    const organizationName = getOrganizationName(locale as Locale);

    // Handle date format - support both DD/MM/YYYY and YYYY-MM-DD formats
    let isoDate: string;
    if (post.date.includes('/')) {
        const [day, month, year] = post.date.split('/');
        isoDate = `${year}-${month}-${day}`;
    } else {
        isoDate = post.date;
    }

    // Convert lastModified to ISO format if available
    let isoModifiedDate: string;
    if (post.lastModified) {
        if (post.lastModified.includes('/')) {
            const [modDay, modMonth, modYear] = post.lastModified.split('/');
            isoModifiedDate = `${modYear}-${modMonth}-${modDay}`;
        } else {
            isoModifiedDate = post.lastModified;
        }
    } else {
        isoModifiedDate = isoDate;
    }

    // Construct absolute image URL for schema
    const schemaImageUrl = post.image.startsWith('http')
        ? post.image
        : `https://www.tirgul.net${post.image.startsWith('/') ? '' : '/'}${post.image}`;

    const articleSchema = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": post.title,
        "description": post.excerpt,
        "image": schemaImageUrl,
        "datePublished": isoDate,
        "dateModified": isoModifiedDate,
        "author": post.author ? {
            "@type": "Person",
            "name": post.author
        } : {
            "@type": "Organization",
            "name": organizationName,
            "url": "https://www.tirgul.net"
        },
        "publisher": {
            "@type": "Organization",
            "name": organizationName,
            "logo": {
                "@type": "ImageObject",
                "url": "https://www.tirgul.net/logo.png"
            }
        },
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/blog/${slug}`
        },
        "keywords": post.tags.join(', '),
        "articleSection": post.categoryLabel,
        "inLanguage": toHreflang(locale as Locale)
    };

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": t('breadcrumb.home'),
                "item": getLocalizedUrl('/', locale as Locale)
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": t('breadcrumb.blog'),
                "item": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/blog`
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": post.title,
                "item": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/blog/${slug}`
            }
        ]
    };

    // FAQPage schema, built from the FAQ block authored inside the post content.
    const faqs = extractFaqs(post.content);
    const faqSchema = faqs.length >= 2 ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": f.answer
            }
        }))
    } : null;

    // Note: Content is trusted as it comes from our own JSON files in /content/blog/
    // which are created and maintained by the development team

    return (
        <div className="min-h-screen flex flex-col bg-[#fffbf5]">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(articleSchema)
                }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(breadcrumbSchema)
                }}
            />
            {faqSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(faqSchema)
                    }}
                />
            )}
            <Header />

            <main id="main-content" tabIndex={-1} className="flex-1">
                {/* Breadcrumbs */}
                <div className="container-custom py-4">
                    <Breadcrumb
                        items={[
                            { label: t('breadcrumb.home'), href: '/' },
                            { label: t('breadcrumb.blog'), href: '/blog' },
                            { label: post.title },
                        ]}
                    />
                </div>

                {/* Article Content */}
                <section className="pb-16">
                    <div className="container-custom max-w-3xl">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 text-sky-700 hover:text-sky-800 font-bold mb-4 transition-colors"
                        >
                            <ArrowRight size={18} aria-hidden="true" className="ltr:rotate-180" />
                            <span>{commonT('blog.backToBlog')}</span>
                        </Link>
                        <article className="bg-white rounded-3xl shadow-sm overflow-hidden border border-slate-100">
                            <div className="p-6 md:p-12">
                            <header className="mb-8">
                                <div className="flex items-center gap-2 mb-6">
                                    <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-500 to-sky-600 text-white text-xs font-bold shadow-sm">
                                        {post.categoryLabel}
                                    </span>
                                </div>

                                <h1 className="text-3xl md:text-4xl font-black text-slate-800 leading-tight mb-6">
                                    {post.title}
                                </h1>

                                <div className="flex items-center gap-6 text-sm text-slate-500">
                                    <time dateTime={isoDate} className="flex items-center gap-2"><Calendar size={16} aria-hidden="true" /> {post.date}</time>
                                    <span className="flex items-center gap-2"><Clock size={16} /> {post.readTime} {commonT('blog.readingTime')}</span>
                                </div>
                            </header>
                            <Image
                                src={post.image}
                                alt={post.imageAlt ?? ''}
                                width={1200}
                                height={675}
                                sizes="(max-width: 800px) 100vw, 768px"
                                priority
                                className="mb-8 h-auto w-full rounded-2xl"
                            />

                            <div
                                className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-sky-600 prose-strong:text-slate-800"
                                dangerouslySetInnerHTML={{ __html: post.content }}
                            />

                            {/* Tags */}
                            <div className="mt-10 pt-8 border-t border-slate-100">
                                <div className="flex flex-wrap gap-2">
                                    {post.tags.map(tag => (
                                        <span key={tag} className="text-sm bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg font-medium">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Related Help Topics */}
                            {(() => {
                                
                                if (relatedTopics.length === 0) return null;
                                return (
                                    <div className="mt-10 pt-8 border-t border-slate-100">
                                        <div className="flex items-center gap-2 mb-6">
                                            <GraduationCap size={20} className="text-emerald-600" />
                                            <h3 className="font-bold text-slate-800">{commonT('blog.relatedGuides')}</h3>
                                        </div>
                                        <div className="grid sm:grid-cols-3 gap-3">
                                            {relatedTopics.map(topic => (
                                                <Link
                                                    key={topic.slug}
                                                    href={`/help/${topic.slug}`}
                                                    className="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 rounded-xl p-4 transition-all border border-emerald-100 hover:border-emerald-200 group"
                                                >
                                                    <BookOpen size={18} className="text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                                                    <span className="font-bold text-emerald-800">{topic.title}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                            </div>
                        </article>

                        {relatedTopics[0] && <div className="mt-10"><ReadyWorksheetLinks locale={locale as Locale} help={relatedTopics[0].slug} limit={6} /></div>}

                        {/* CTA */}
                        <div className="mt-8 bg-gradient-to-br from-orange-500 to-orange-600 text-white p-8 rounded-3xl shadow-xl shadow-orange-200/50">
                            <h3 className="text-2xl font-black mb-3">{commonT('blog.readyToPractice')}</h3>
                            <p className="text-orange-100 mb-6 text-lg">
                                {commonT('blog.practiceCta')}
                            </p>
                            <Link
                                href="/worksheet"
                                className="inline-flex items-center gap-2 bg-white text-orange-600 px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all"
                            >
                                <span>{commonT('blog.allGenerators')}</span>
                                <ArrowLeft size={18} aria-hidden="true" className="ltr:rotate-180" />
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
