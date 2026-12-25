import WorksheetClient from '@/components/worksheet/WorksheetClient';
import { ReadyWorksheetLinks } from '@/components/landing/ReadyWorksheetLinks';
import { FeaturedTopicGames } from '@/components/games3d/FeaturedTopicGames';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generateAlternates, generateOpenGraphMeta, generateTwitterMeta, getOrganizationName, getEducationalLevels, toHreflang, getLocalizedUrl } from '@/lib/seo';
import type { Locale } from '@/i18n/config';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'meta' });

    const title = t('pages.worksheet.title');
    const description = t('pages.worksheet.description');

    return {
        title,
        description,
        alternates: generateAlternates('/worksheet/math', locale as Locale),
        openGraph: generateOpenGraphMeta(locale as Locale, title, description, '/worksheet/math'),
        twitter: generateTwitterMeta(title, description),
    };
}

export default async function MathWorksheetPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations({ locale, namespace: 'meta' });
    const eduLevels = getEducationalLevels(locale as Locale);
    const orgName = getOrganizationName(locale as Locale);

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
                "name": t('pages.worksheet.title'),
                "item": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/worksheet/math`
            }
        ]
    };

    const educationalResourceSchema = {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "name": t('pages.worksheet.title'),
        "description": t('pages.worksheet.description'),
        "url": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/worksheet/math`,
        "inLanguage": toHreflang(locale as Locale),
        "learningResourceType": "Worksheet",
        "educationalLevel": eduLevels,
        "educationalUse": "Practice",
        "interactivityType": "active",
        "isAccessibleForFree": true,
        "provider": {
            "@type": "Organization",
            "name": orgName,
            "url": "https://www.tirgul.net"
        }
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(educationalResourceSchema) }}
            />
            <WorksheetClient />
            <div className="container-custom py-10 print:hidden"><ReadyWorksheetLinks locale={locale as Locale} generator="/worksheet/math" limit={30} /></div>
            <FeaturedTopicGames locale={locale} topic="arithmetic" />
        </>
    );
}
