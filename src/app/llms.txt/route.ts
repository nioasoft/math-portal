import { localeConfig, locales } from '@/i18n/config';
import { getLandingCopy } from '@/lib/landing/content';
import { PLAY_TOPIC_IDS, TIMES_TABLES } from '@/lib/landing/hubs';
import { PRINTABLE_SLUGS } from '@/lib/landing/printables';
import { WORKBOOK_GRADES, workbookSlug } from '@/lib/landing/workbooks';
import { WORKSHEET_TOPICS } from '@/lib/landing/worksheets';
import { getLocalizedUrl } from '@/lib/seo';

export const dynamic = 'force-static';

/** Plain-text map of the site for AI assistants (https://llmstxt.org). English, with the other languages listed. */
export function GET() {
  const url = (path: string) => getLocalizedUrl(path, 'en');
  const sheets = getLandingCopy('en', 'worksheets');
  const tables = getLandingCopy('en', 'tables');
  const play = getLandingCopy('en', 'play');
  const activities = getLandingCopy('en', 'activities');
  const link = (label: string, path: string, note?: string) => `- [${label}](${url(path)})${note ? `: ${note}` : ''}`;

  const body = [
    '# Tirgul (tirgul.net)',
    '',
    '> Free printable maths worksheets and browser maths games for grades 1-6 (ages 6-12), in seven languages. No account needed. Worksheets print on A4 with an optional answer page.',
    '',
    '## Languages',
    ...locales.map((locale) => `- [${localeConfig[locale].name}](${getLocalizedUrl('/', locale)})`),
    '',
    '## Ready-to-print worksheets',
    ...WORKSHEET_TOPICS.map((topic) => link(sheets[topic.slug].name, `/worksheet/${topic.slug}`, `Grade ${topic.grade}. ${sheets[topic.slug].metaDescription}`)),
    '',
    '## Workbooks',
    link(activities.workbooks.hub.name, '/workbook', activities.workbooks.hub.metaDescription),
    ...WORKBOOK_GRADES.map((grade) => link(activities.workbooks.grades[grade].name, `/workbook/${workbookSlug(grade)}`, activities.workbooks.grades[grade].metaDescription)),
    '',
    '## Printable activities',
    link(activities.printables.hub.name, '/printables', activities.printables.hub.metaDescription),
    ...PRINTABLE_SLUGS.map((slug) => link(activities.printables.items[slug].name, `/printables/${slug}`, activities.printables.items[slug].metaDescription)),
    '',
    '## Times tables',
    link(tables.hub.name, '/multiplication-table', tables.hub.metaDescription),
    ...TIMES_TABLES.map((n) => link(tables[n].name, `/multiplication-table/${n}`)),
    '',
    '## Worksheet generators',
    link('Arithmetic', '/worksheet/math', 'choose operation, number range and amount'),
    ...[['Fractions', '/fractions'], ['Decimals', '/decimals'], ['Percentages', '/percentage'], ['Geometry', '/geometry'], ['Word problems', '/word-problems'], ['Unit conversion', '/units'], ['Number sequences', '/series'], ['Ratio', '/ratio']].map(([label, path]) => link(label, path)),
    '',
    '## Daily practice',
    link(activities.daily.name, '/daily', activities.daily.metaDescription),
    '',
    '## Games',
    link('All games', '/play'),
    ...PLAY_TOPIC_IDS.map((id) => link(play.topic[id].name, `/play/topic/${id}`, play.topic[id].metaDescription)),
    '',
    '## By grade',
    ...[1, 2, 3, 4, 5, 6].map((grade) => link(`Grade ${grade}`, `/grade/${grade}`)),
    '',
    '## For parents',
    link('Teaching guides', '/help'),
    link('Articles', '/blog'),
    link('Editorial guidelines', '/editorial-guidelines'),
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
