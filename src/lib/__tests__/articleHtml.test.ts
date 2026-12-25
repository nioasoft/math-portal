import { describe, expect, it } from 'vitest';
import { renderArticleHtml } from '../articleHtml';

describe('renderArticleHtml', () => {
    it('keeps the reader in their language', () => {
        expect(renderArticleHtml("<p><a href='/play'>Games</a></p>", 'en')).toBe("<p><a href='/en/play'>Games</a></p>");
        expect(renderArticleHtml("<p><a href='/play'>משחקים</a></p>", 'he')).toBe("<p><a href='/play'>משחקים</a></p>");
    });
    it('links straight to the arithmetic generator', () => {
        expect(renderArticleHtml("<a href='/worksheet?op=mul'>x</a>", 'de')).toBe("<a href='/de/worksheet/math?op=mul&amp;range=100'>x</a>");
    });
    it('leaves external links and anchors alone', () => {
        const html = '<a href="https://example.com/a">x</a><a href="#top">y</a>';
        expect(renderArticleHtml(html, 'en')).toBe(html);
    });
    it('isolates equations in the text only', () => {
        expect(renderArticleHtml('<p>נחשב 7 × 8 = 56. יפה</p>', 'he')).toBe('<p>נחשב <bdi dir="ltr">7 × 8 = 56</bdi>. יפה</p>');
    });
});
