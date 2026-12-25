import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { locales, type Locale } from '@/i18n/config';
import { countWords } from '@/lib/contentQuality';
import { getMathNotation } from '@/lib/math-notation';
import { getLandingCopy, type Faq } from '../content';
import { PRINTABLE_SLUGS } from '../printables';
import { PLAY_TOPIC_IDS, TIMES_TABLES } from '../hubs';
import { WORKSHEET_SLUGS } from '../worksheets';

// `LANDING_LOCALE=he npx vitest run src/lib/landing/__tests__/content.test.ts` checks one language.
const selected = locales.filter((locale) => !process.env.LANDING_LOCALE || process.env.LANDING_LOCALE === locale);
const GRADES = ['1', '2', '3', '4', '5', '6'];
const SCRIPT: Record<Locale, RegExp> = { he: /[א-ת]/, ar: /[\u0600-\u06ff]/, ru: /[а-яё]/i, zh: /[\u4e00-\u9fff]/, en: /[a-z]/i, de: /[a-z]/i, es: /[a-z]/i };

interface Entry { id: string; copy: Record<string, unknown> & { faqs?: Faq[]; metaTitle?: string; metaDescription?: string }; words: number }

const strings = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];

function entries(locale: Locale): Entry[] {
  const worksheets = getLandingCopy(locale, 'worksheets');
  const tables = getLandingCopy(locale, 'tables');
  const play = getLandingCopy(locale, 'play');
  const grades = getLandingCopy(locale, 'grades');
  const { workbooks, printables, daily } = getLandingCopy(locale, 'activities');
  const make = (id: string, copy: unknown, words: number): Entry => {
    if (!copy) throw new Error(`${locale}: missing ${id}`);
    return { id, copy: copy as Entry['copy'], words };
  };
  return [
    ...WORKSHEET_SLUGS.map((slug) => make(`worksheets.${slug}`, worksheets[slug], 190)),
    make('tables.hub', tables.hub, 200),
    ...TIMES_TABLES.map((n) => make(`tables.${n}`, tables[n], 130)),
    ...GRADES.map((id) => make(`play.grade.${id}`, play.grade[id], 130)),
    ...PLAY_TOPIC_IDS.map((id) => make(`play.topic.${id}`, play.topic[id], 130)),
    ...(['math', 'fractions', 'percentage'] as const).map((id) => make(`play.quiz.${id}`, play.quiz[id], 150)),
    ...GRADES.map((id) => make(`grades.${id}`, grades[id], 200)),
    make('activities.hub.workbooks', workbooks.hub, 140),
    ...GRADES.map((id) => make(`activities.workbook.${id}`, workbooks.grades[id], 80)),
    make('activities.hub.printables', printables.hub, 110),
    ...PRINTABLE_SLUGS.map((slug) => make(`activities.printable.${slug}`, printables.items[slug], 90)),
    make('activities.hub.daily', daily, 130),
  ];
}

const LISTS: Record<string, [string, number][]> = {
  worksheets: [['skills', 3], ['steps', 3], ['mistakes', 2], ['faqs', 3]],
  'tables.hub': [['howTo', 3], ['faqs', 4]],
  tables: [['tricks', 2], ['faqs', 2]],
  'play.quiz': [['howToPlay', 3], ['skills', 3], ['faqs', 3]],
  play: [['faqs', 2]],
  grades: [['goals', 5], ['faqs', 3]],
  'activities.hub': [['steps', 3], ['faqs', 2]],
  'activities.printable': [['steps', 3]],
  'activities.workbook': [],
};

/** Every plain `a op b = c` written in the copy, with the locale's separators normalised. */
function wrongEquations(text: string, locale: Locale): string[] {
  const { decimal, thousands } = getMathNotation(locale);
  const parse = (raw: string) => {
    const compact = raw.replace(/[\s\u00a0\u202f]/g, '');
    return Number(compact.split(thousands === ' ' ? '\u0000' : thousands).join('').replace(decimal, '.'));
  };
  const N = '(\\d{1,3}(?:[\\u00a0 .,]\\d{3})+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?)';
  // No operator, slash or digit right before the first operand or after the result: longer expressions are out of scope.
  const pattern = new RegExp(`(?<![\\d+−\\-–×·÷:/.,(=] ?)${N}\\s*([+−\\-–×·÷:])\\s*${N}\\s*=\\s*${N}(?![\\d]*\\s*[/%+−\\-×·÷:])(?!\\d)`, 'gu');
  const wrong: string[] = [];
  for (const match of text.replace(/[\u2066-\u2069\u200e\u200f]/g, '').matchAll(pattern)) {
    const [a, b, c] = [match[1], match[3], match[4]].map(parse);
    const value = match[2] === '+' ? a + b : '×·'.includes(match[2]) ? a * b : '÷:'.includes(match[2]) ? a / b : a - b;
    if (Number.isFinite(value) && Math.abs(value - c) > 1e-9 && !(/[÷:]/.test(match[2]) && Math.floor(value) === c && a % b !== 0)) wrong.push(match[0]);
  }
  return wrong;
}

describe.each(selected)('landing content: %s', (locale) => {
  it('is complete, deep enough and written in its own language', () => {
    const problems: string[] = [];
    for (const { id, copy, words } of entries(locale)) {
      const all = strings(copy);
      const text = all.join('\n');
      if (all.some((value) => !value.trim())) problems.push(`${id}: empty string`);
      const count = countWords(text);
      // One Chinese word is about 1.6 characters, and countWords counts characters.
      const minimum = Math.round(words * (locale === 'zh' ? 1.5 : 1));
      if (count < minimum) problems.push(`${id}: ${count} words, needs ${minimum}`);
      for (const value of all) if (value.length > 25 && !SCRIPT[locale].test(value)) problems.push(`${id}: wrong script "${value.slice(0, 40)}"`);
      const key = Object.keys(LISTS).find((prefix) => id.startsWith(prefix))!;
      for (const [field, minimumItems] of LISTS[key]) {
        const list = copy[field];
        if (!Array.isArray(list) || list.length < minimumItems) problems.push(`${id}.${field}: needs ${minimumItems}+ items`);
      }
      if (/[<>]\/?[a-z]|\*\*|\[[^\]]+\]\(/i.test(text)) problems.push(`${id}: markup in plain text`);
      if (getMathNotation(locale).division === ':' ? /÷/.test(text) : /\d ?: ?\d+ ?=/.test(text)) problems.push(`${id}: wrong division sign`);
      if (getMathNotation(locale).multiplication === '·' ? /\d ?× ?\d/.test(text) : /\d ?· ?\d/.test(text)) problems.push(`${id}: wrong multiplication sign`);
      for (const equation of wrongEquations(text, locale)) problems.push(`${id}: wrong equation "${equation}"`);
    }
    expect(problems).toEqual([]);
  });

  it('has unique titles and descriptions that fit a search result', () => {
    const problems: string[] = [];
    const seen = new Map<string, string>();
    const [titleMax, descriptionMin, descriptionMax] = locale === 'zh' ? [32, 45, 90] : [62, 100, 165];
    for (const { id, copy } of entries(locale)) {
      if (id.startsWith('play.quiz')) continue;
      const { metaTitle = '', metaDescription = '' } = copy;
      if (!metaTitle || metaTitle.length > titleMax) problems.push(`${id}.metaTitle: ${metaTitle.length} chars, max ${titleMax}`);
      if (metaDescription.length < descriptionMin || metaDescription.length > descriptionMax) problems.push(`${id}.metaDescription: ${metaDescription.length} chars, wants ${descriptionMin}-${descriptionMax}`);
      for (const value of [metaTitle, metaDescription, String(copy.title), String(copy.answer)]) {
        const owner = seen.get(value);
        if (owner && owner !== id) problems.push(`${id}: repeats ${owner}: "${value.slice(0, 50)}"`);
        seen.set(value, id);
      }
      for (const faq of copy.faqs ?? []) {
        const owner = seen.get(faq.a);
        if (owner) problems.push(`${id}: FAQ answer repeats ${owner}`);
        seen.set(faq.a, id);
      }
    }
    expect(problems).toEqual([]);
  });

  it('is reachable on disk only through the expected files', () => {
    expect(fs.readdirSync(`content/landing/${locale}`).sort()).toEqual(['activities.json', 'grades.json', 'play.json', 'tables.json', 'worksheets.json']);
  });
});
