import { parseAnswer } from '@/lib/game/parse-answer';
import type { Locale } from '@/i18n/config';
import { createExercises, seededRandom, type Exercise, type Random, type WorksheetSlug } from './exercises';
import { shuffle } from './printables';
import { WORKBOOK_TOPICS, type WorkbookGrade } from './workbooks';
import { WORKSHEET_TOPICS } from './worksheets';

export const DAILY_COUNT = 8;
export const DAILY_KEY = 'daily_challenge_v1';

export interface DailyQuestion { slug: WorksheetSlug; exercise: Exercise }

/** Local calendar day: the challenge changes at the child's midnight, not at UTC's. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const shiftDay = (key: string, days: number): string => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
};

export type AnswerKind = 'number' | 'compare';

/** Only answers a child can type on a phone: one number, or a comparison sign. */
export function answerKind({ answer }: Exercise): AnswerKind | null {
  if (answer.length !== 1) return null;
  if (answer[0].t === 'num') return 'number';
  return answer[0].t === 'op' ? 'compare' : null;
}

export function isCorrect({ answer: [token] }: Exercise, typed: string, locale: Locale): boolean {
  if (token.t === 'op') return typed === token.v;
  return token.t === 'num' && parseAnswer(typed, locale) === token.v;
}

/** One question per skill first, then a second round, in a fresh order. */
export function createChallenge(grade: WorkbookGrade, random: Random): DailyQuestion[] {
  // A little spiral review: skills from the grade below keep coming back.
  const review = WORKSHEET_TOPICS.filter((topic) => topic.grade === grade - 1).map((topic) => topic.slug);
  const slugs = [...shuffle(random, WORKBOOK_TOPICS[grade]), ...shuffle(random, review)];
  const pool = slugs.map((slug) => createExercises(slug, 12, random)
    .filter((exercise) => answerKind(exercise))
    .map((exercise) => ({ slug, exercise }))).filter((questions) => questions.length > 0);
  const questions: DailyQuestion[] = [];
  for (let round = 0; questions.length < DAILY_COUNT; round++) {
    for (const group of pool) if (questions.length < DAILY_COUNT && group[round]) questions.push(group[round]);
  }
  return shuffle(random, questions);
}

/** Everyone in a grade gets the same questions on the same day, so siblings and classes can compare. */
export const dailySeed = (day: string, grade: number) => Number(day.replaceAll('-', '')) * 10 + grade;
export const createDailyChallenge = (day: string, grade: WorkbookGrade) => createChallenge(grade, seededRandom(dailySeed(day, grade)));

export interface DailyProgress { grade: WorkbookGrade; /** Best score per day. */ days: Record<string, number>; best: number }

export function parseProgress(raw: string | null): DailyProgress | null {
  try {
    const value = JSON.parse(raw ?? 'null') as Partial<DailyProgress> | null;
    if (!value || !value.days || typeof value.days !== 'object' || !([1, 2, 3, 4, 5, 6] as unknown[]).includes(value.grade)) return null;
    const days = Object.fromEntries(Object.entries(value.days).filter(([day, score]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && typeof score === 'number'));
    return { grade: value.grade!, days, best: typeof value.best === 'number' ? value.best : 0 };
  } catch {
    return null;
  }
}

/** Days in a row ending today, or yesterday when today is still open. */
export function streak(days: Record<string, number>, today: string): number {
  let day = today in days ? today : shiftDay(today, -1);
  let count = 0;
  for (; day in days; day = shiftDay(day, -1)) count++;
  return count;
}

export function recordDay(progress: DailyProgress, today: string, score: number): DailyProgress {
  const days = { ...progress.days, [today]: Math.max(score, progress.days[today] ?? 0) };
  return { ...progress, days, best: Math.max(progress.best, streak(days, today)) };
}
