import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/config';
import { getLandingCopy } from '@/lib/landing/content';
import { WORKSHEET_TOPICS } from '@/lib/landing/worksheets';
import { LinkGrid, Section } from './Landing';

/** Ready-made sheets for a parent guide (`help`) or a generator (`generator` path). Renders nothing when none match. */
export async function ReadyWorksheetLinks({ locale, help, generator, limit = 9 }: { locale: Locale; help?: string; generator?: string; limit?: number }) {
    const t = await getTranslations({ locale, namespace: 'landing.grade' });
    const copy = getLandingCopy(locale, 'worksheets');
    const links = WORKSHEET_TOPICS
        .filter((topic) => (help ? topic.help === help : topic.generator.split('?')[0] === generator))
        .slice(0, limit)
        .map((topic) => ({ href: `/worksheet/${topic.slug}`, label: copy[topic.slug].name }));
    return links.length ? <Section title={t('ready')}><LinkGrid source={help ? 'help' : 'generator'} links={links} /></Section> : null;
}
