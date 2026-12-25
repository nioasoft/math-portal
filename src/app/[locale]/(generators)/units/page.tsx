import UnitsClient from '@/components/worksheet/UnitsClient';
import { FeaturedTopicGames } from '@/components/games3d/FeaturedTopicGames';
import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { generateAlternates, generateOpenGraphMeta, generateTwitterMeta, getOrganizationName, getEducationalLevels, toHreflang, getLocalizedUrl } from '@/lib/seo';
import type { Locale } from '@/i18n/config';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'meta' });

    const title = t('pages.units.title');
    const description = t('pages.units.description');

    return {
        title,
        description,
        alternates: generateAlternates('/units', locale as Locale),
        openGraph: generateOpenGraphMeta(locale as Locale, title, description, '/units'),
        twitter: generateTwitterMeta(title, description),
    };
}

export default async function UnitsPage({ params }: { params: Promise<{ locale: string }> }) {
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
                "name": t('pages.units.title'),
                "item": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/units`
            }
        ]
    };

    const educationalResourceSchema = {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        "name": t('pages.units.title'),
        "description": t('pages.units.description'),
        "url": `https://www.tirgul.net${locale !== 'he' ? `/${locale}` : ''}/units`,
        "inLanguage": toHreflang(locale as Locale),
        "learningResourceType": "Worksheet",
        "educationalLevel": eduLevels.slice(2), // Grades 3-6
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
            <UnitsClient />
            <FeaturedTopicGames locale={locale} topic="units" />
        </>
    );
}
