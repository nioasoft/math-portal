import { BASE_URL, getEducationalLevels, getLocalizedUrl, getOrganizationName, toHreflang } from './seo';
import { locales, type Locale } from '@/i18n/config';

const ORG_ID = `${BASE_URL}/#organization`;
const ref = (id: string) => ({ '@id': id });

/** One connected graph for the whole site; page schemas point back at it by @id. */
export function buildSiteJsonLd(locale: Locale, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': ORG_ID,
        name: getOrganizationName(locale),
        alternateName: ['Tirgul', 'תרגול', 'tirgul.net'],
        url: BASE_URL,
        logo: `${BASE_URL}/logo.png`,
        description,
        knowsLanguage: locales.map(toHreflang),
      },
      {
        '@type': 'WebSite',
        '@id': `${getLocalizedUrl('/', locale)}#website`,
        name: getOrganizationName(locale),
        url: getLocalizedUrl('/', locale),
        inLanguage: toHreflang(locale),
        publisher: ref(ORG_ID),
      },
    ],
  };
}

export interface Crumb {
  label: string;
  /** Locale-less path. The last crumb is the current page and still needs its path. */
  path: string;
}

export function buildBreadcrumbJsonLd(locale: Locale, crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: getLocalizedUrl(crumb.path, locale),
    })),
  };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

export function buildLearningResourceJsonLd(args: {
  locale: Locale;
  path: string;
  name: string;
  description: string;
  type: 'Worksheet' | 'Workbook' | 'Quiz' | 'Game' | 'Guide' | 'Reference';
  grades: readonly [number, number];
  teaches: string;
  dateModified?: string;
}) {
  const { locale, path, name, description, type, grades, teaches, dateModified } = args;
  const url = getLocalizedUrl(path, locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': `${url}#learning-resource`,
    name,
    description,
    url,
    inLanguage: toHreflang(locale),
    learningResourceType: type,
    educationalLevel: getEducationalLevels(locale).slice(grades[0] - 1, grades[1]),
    // School starts at six, so grade n is roughly ages n+5 to n+6.
    typicalAgeRange: `${grades[0] + 5}-${grades[1] + 6}`,
    teaches,
    isAccessibleForFree: true,
    ...(dateModified ? { dateModified } : {}),
    publisher: ref(ORG_ID),
  };
}
