import type { WorksheetSlug } from './exercises';
import type { ColorOperation, Difficulty, SudokuSize } from './printables';
import { WORKSHEET_TOPICS } from './worksheets';

export const WORKBOOK_GRADES = [1, 2, 3, 4, 5, 6] as const;
export type WorkbookGrade = (typeof WORKBOOK_GRADES)[number];
export const workbookSlug = (grade: number) => `grade-${grade}`;

const own = (grade: number) => WORKSHEET_TOPICS.filter((topic) => topic.grade === grade).map((topic) => topic.slug);

/** Skills in each grade's ready-made workbook. Upper grades start with a review of the year before. */
export const WORKBOOK_TOPICS: Record<WorkbookGrade, readonly WorksheetSlug[]> = {
  1: own(1),
  2: ['addition-within-20', ...own(2)],
  3: own(3),
  4: own(4),
  5: ['long-division', 'order-of-operations', 'comparing-fractions', ...own(5)],
  6: ['adding-fractions-different-denominators', 'adding-subtracting-decimals', ...own(6)],
};

export type PuzzlePage =
  | { kind: 'pyramids'; difficulty: Difficulty }
  | { kind: 'color'; operation: ColorOperation }
  | { kind: 'magic'; difficulty: Difficulty }
  | { kind: 'sudoku'; size: SudokuSize };

/** Two lighter pages per workbook, matched to what the grade can already calculate. */
export const WORKBOOK_PUZZLES: Record<WorkbookGrade, readonly PuzzlePage[]> = {
  1: [{ kind: 'color', operation: '+' }, { kind: 'pyramids', difficulty: 'easy' }],
  2: [{ kind: 'color', operation: '-' }, { kind: 'pyramids', difficulty: 'medium' }],
  3: [{ kind: 'color', operation: '*' }, { kind: 'magic', difficulty: 'medium' }],
  4: [{ kind: 'pyramids', difficulty: 'hard' }, { kind: 'sudoku', size: 6 }],
  5: [{ kind: 'magic', difficulty: 'hard' }, { kind: 'sudoku', size: 6 }],
  6: [{ kind: 'magic', difficulty: 'hard' }, { kind: 'sudoku', size: 9 }],
};

export const WORD_PROBLEMS_PER_PAGE = 4;
/** Answer blocks (one per practice page) that fit on one page of the answer key. */
/** Height of one answer-key page, in rows of plain answers. */
export const ANSWER_ROWS_PER_PAGE = 30;

/** Splits the answer key into pages, keeping each block whole. */
export function paginateAnswers<T extends { rows: number }>(blocks: T[]): T[][] {
  const pages: T[][] = [];
  let used = Infinity;
  for (const block of blocks) {
    if (used + block.rows > ANSWER_ROWS_PER_PAGE) { pages.push([]); used = 0; }
    pages[pages.length - 1].push(block);
    used += block.rows;
  }
  return pages;
}

/** Practice pages in the ready-made workbook of a grade, word problems and puzzles included. */
export function workbookPracticePages(grade: WorkbookGrade, pagesPerTopic = 2): number {
  return WORKBOOK_TOPICS[grade].length * pagesPerTopic + WORKBOOK_PUZZLES[grade].length + 1;
}

/** Client messages the workbook needs on top of the base set. */
export const WORKBOOK_MESSAGES = ['landing.activities', 'landing.sheet', 'landing.page', 'worksheet.print', 'worksheet.document', 'worksheet.wordProblems'] as const;

export const worksheetNames = (copy: Record<string, { name: string }>): Record<string, string> =>
  Object.fromEntries(Object.entries(copy).map(([slug, { name }]) => [slug, name]));
