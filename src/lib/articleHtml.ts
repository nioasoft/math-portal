import { defaultLocale, type Locale } from '@/i18n/config';
import { splitEquations } from './equations';

/**
 * Article bodies are stored as HTML with the same root-relative links in every
 * language. Links are pointed at the reader's language (a bare "/play" is the
 * Hebrew page), and equations are isolated left-to-right for Hebrew and Arabic.
 */
export function renderArticleHtml(html: string, locale: Locale): string {
    const prefix = locale === defaultLocale ? '' : `/${locale}`;
    return html
        .replace(/href=(['"])(\/[^'"]*)\1/g, (_, quote: string, path: string) => {
            // The arithmetic generator moved from /worksheet?op=… to /worksheet/math?op=…
            const target = path.replace(/^\/worksheet\?op=(mul|div)$/, '/worksheet/math?op=$1&range=100').replace(/^\/worksheet\?/, '/worksheet/math?');
            return `href=${quote}${prefix}${target.replaceAll('&', '&amp;')}${quote}`;
        })
        .replace(/>([^<]+)</g, (_, text: string) => `>${splitEquations(text).map((part, i) => (i % 2 ? `<bdi dir="ltr">${part}</bdi>` : part)).join('')}<`);
}
