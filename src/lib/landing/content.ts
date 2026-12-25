import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from '@/i18n/config';
import type { WorksheetSlug } from './exercises';
import type { PlayTopic, TIMES_TABLES } from './hubs';
import type { PrintableSlug } from './printables';

/**
 * Copy for the landing pages: `content/landing/{locale}/{file}.json`, one complete
 * set per locale (enforced by the tests, so there is no fallback language here).
 */
export interface Faq { q: string; a: string }

interface PageCopy {
  /** H1. */
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** Self-contained 2–3 sentence answer that opens the page. */
  answer: string;
  faqs: Faq[];
}

export interface WorksheetCopy extends PageCopy {
  /** Short label for links and breadcrumbs. */
  name: string;
  skills: string[];
  steps: string[];
  example: string;
  mistakes: string[];
  tip: string;
}

export interface TimesTableHubCopy extends PageCopy { name: string; howTo: string[] }
export interface TimesTableCopy extends PageCopy { name: string; tricks: string[]; mistake: string }
export interface PlayHubCopy extends PageCopy { name: string; body: string }
export interface QuizCopy { answer: string; howToPlay: string[]; skills: string[]; faqs: Faq[] }
export interface GradeCopy extends PageCopy { goals: string[]; routine: string }

export interface ActivityHubCopy extends PageCopy { name: string; steps: string[] }
export interface WorkbookCopy extends Omit<PageCopy, 'faqs'> { name: string; tip: string }
export interface PrintableCopy extends WorkbookCopy { steps: string[] }

export interface LandingCopy {
  worksheets: Record<WorksheetSlug, WorksheetCopy>;
  tables: { hub: TimesTableHubCopy } & Record<(typeof TIMES_TABLES)[number], TimesTableCopy>;
  play: {
    grade: Record<string, PlayHubCopy>;
    topic: Record<PlayTopic, PlayHubCopy>;
    quiz: Record<'math' | 'fractions' | 'percentage', QuizCopy>;
  };
  grades: Record<string, GradeCopy>;
  activities: {
    workbooks: { hub: ActivityHubCopy; grades: Record<string, WorkbookCopy> };
    printables: { hub: ActivityHubCopy; items: Record<PrintableSlug, PrintableCopy> };
    daily: ActivityHubCopy;
  };
}

export function getLandingCopy<K extends keyof LandingCopy>(locale: Locale, file: K): LandingCopy[K] {
  const target = path.join(process.cwd(), 'content', 'landing', locale, `${file}.json`);
  // Writers may paste bidi isolates around equations; <MathText> does that job at render time.
  return JSON.parse(fs.readFileSync(target, 'utf8').replace(/[\u2066-\u2069\u200e\u200f]/g, '')) as LandingCopy[K];
}

/** Last substantive change to the landing content; feeds the sitemap and JSON-LD. */
export const LANDING_UPDATED = '2026-12-25';
