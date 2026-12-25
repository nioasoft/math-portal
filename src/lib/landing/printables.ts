/**
 * Puzzles and activity sheets that print next to the ordinary worksheets.
 * Everything takes a `Random`, so a fixed seed gives the same static first page.
 */
import type { Random } from './exercises';

export const PRINTABLE_SLUGS = ['color-by-answer', 'number-pyramids', 'sudoku-for-kids', 'magic-squares', 'multiplication-bingo', 'multiplication-flash-cards', 'certificate'] as const;
export type PrintableSlug = (typeof PRINTABLE_SLUGS)[number];

export type Difficulty = 'easy' | 'medium' | 'hard';
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const PRINTABLE_GRADES: Record<PrintableSlug, readonly [number, number]> = {
  'color-by-answer': [1, 4],
  'number-pyramids': [1, 5],
  'sudoku-for-kids': [1, 6],
  'magic-squares': [2, 6],
  'multiplication-bingo': [2, 5],
  'multiplication-flash-cards': [2, 5],
  certificate: [1, 6],
};

const int = (r: Random, min: number, max: number) => Math.floor(r() * (max - min + 1)) + min;
export function shuffle<T>(r: Random, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** `null` is an empty box; `solution` holds every value. */
export interface Puzzle<T = (number | null)[][]> { given: T; solution: number[][] }

/** Empties boxes in random order for as long as `solvable` still holds, down to `keep` given numbers. */
function dig(r: Random, solution: number[][], keep: number, solvable: (given: (number | null)[][]) => boolean): (number | null)[][] {
  const given: (number | null)[][] = solution.map((row) => [...row]);
  const cells = shuffle(r, solution.flatMap((row, y) => row.map((_, x) => [y, x] as const)));
  let left = cells.length;
  for (const [y, x] of cells) {
    if (left <= keep) break;
    given[y][x] = null;
    if (solvable(given)) left--;
    else given[y][x] = solution[y][x];
  }
  return given;
}

/* ---------- Number pyramids: each brick is the sum of the two below it ---------- */

/** Rows from the top brick down. Every step is one addition or subtraction, so no guessing is needed. */
export function pyramidSolvable(given: (number | null)[][]): boolean {
  const known = given.map((row) => row.map((value) => value !== null));
  for (let changed = true; changed; ) {
    changed = false;
    for (let y = 0; y < known.length - 1; y++) {
      for (let x = 0; x < known[y].length; x++) {
        const trio = [[y, x], [y + 1, x], [y + 1, x + 1]] as const;
        const missing = trio.filter(([a, b]) => !known[a][b]);
        if (missing.length !== 1) continue;
        known[missing[0][0]][missing[0][1]] = true;
        changed = true;
      }
    }
  }
  return known.every((row) => row.every(Boolean));
}

export function createPyramid(r: Random, difficulty: Difficulty): Puzzle {
  const [base, max] = ({ easy: [3, 5], medium: [4, 12], hard: [4, 60] } as const)[difficulty];
  const rows = [Array.from({ length: base }, () => int(r, 1, max))];
  while (rows[0].length > 1) rows.unshift(rows[0].slice(1).map((value, i) => value + rows[0][i]));
  // Easy: the whole bottom row is given, so the child only adds.
  const given = difficulty === 'easy'
    ? rows.map((row, y) => row.map((value) => (y === base - 1 ? value : null)))
    : dig(r, rows, base, pyramidSolvable);
  return { given, solution: rows };
}

/* ---------- Magic squares: every row, column and diagonal has the same sum ---------- */

const LO_SHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
const MAGIC_LINES = [
  ...[0, 1, 2].map((i) => [[i, 0], [i, 1], [i, 2]] as const),
  ...[0, 1, 2].map((i) => [[0, i], [1, i], [2, i]] as const),
  [[0, 0], [1, 1], [2, 2]] as const,
  [[0, 2], [1, 1], [2, 0]] as const,
];

/** With the sum printed, any line that has two numbers gives the third. */
export function magicSolvable(given: (number | null)[][]): boolean {
  const known = given.map((row) => row.map((value) => value !== null));
  for (let changed = true; changed; ) {
    changed = false;
    for (const line of MAGIC_LINES) {
      const missing = line.filter(([y, x]) => !known[y][x]);
      if (missing.length !== 1) continue;
      known[missing[0][0]][missing[0][1]] = true;
      changed = true;
    }
  }
  return known.every((row) => row.every(Boolean));
}

export function createMagicSquare(r: Random, difficulty: Difficulty): Puzzle & { sum: number } {
  const [step, offset, keep] = {
    easy: [1, 0, 5],
    medium: [int(r, 1, 3), int(r, 2, 15), 4],
    hard: [int(r, 2, 9), int(r, 10, 60), 3],
  }[difficulty];
  let square = LO_SHU.map((row) => row.map((value) => value * step + offset));
  for (let turns = int(r, 0, 3); turns > 0; turns--) square = square[0].map((_, x) => square.map((row) => row[x]).reverse());
  if (r() < 0.5) square = square.map((row) => [...row].reverse());
  return { given: dig(r, square, keep, magicSolvable), solution: square, sum: 15 * step + 3 * offset };
}

/* ---------- Sudoku ---------- */

export type SudokuSize = 4 | 6 | 9;
/** Rows and columns of one box. */
export const SUDOKU_BOX: Record<SudokuSize, readonly [number, number]> = { 4: [2, 2], 6: [2, 3], 9: [3, 3] };
const SUDOKU_GIVEN: Record<SudokuSize, number> = { 4: 6, 6: 14, 9: 36 };

/** Number of solutions, counted up to 2: enough to tell a proper puzzle from an ambiguous one. */
export function countSudokuSolutions(given: (number | null)[][]): number {
  const size = given.length as SudokuSize;
  const [boxRows, boxColumns] = SUDOKU_BOX[size];
  const grid = given.map((row) => [...row]);
  const options = (y: number, x: number): number[] => {
    const used = new Set<number | null>();
    for (let i = 0; i < size; i++) used.add(grid[y][i]).add(grid[i][x]);
    const [top, left] = [y - (y % boxRows), x - (x % boxColumns)];
    for (let i = 0; i < boxRows; i++) for (let j = 0; j < boxColumns; j++) used.add(grid[top + i][left + j]);
    return Array.from({ length: size }, (_, i) => i + 1).filter((value) => !used.has(value));
  };
  const solve = (limit: number): number => {
    let best: { y: number; x: number; values: number[] } | undefined;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (grid[y][x] !== null) continue;
        const values = options(y, x);
        if (!best || values.length < best.values.length) best = { y, x, values };
      }
    }
    if (!best) return 1;
    let found = 0;
    for (const value of best.values) {
      grid[best.y][best.x] = value;
      found += solve(limit - found);
      grid[best.y][best.x] = null;
      if (found >= limit) break;
    }
    return found;
  };
  return solve(2);
}

export function createSudoku(r: Random, size: SudokuSize): Puzzle {
  const [boxRows, boxColumns] = SUDOKU_BOX[size];
  const symbols = shuffle(r, Array.from({ length: size }, (_, i) => i + 1));
  // Rows may only move inside their band and bands as a whole; likewise for columns.
  const order = (bands: number, perBand: number) => shuffle(r, Array.from({ length: bands }, (_, i) => i))
    .flatMap((band) => shuffle(r, Array.from({ length: perBand }, (_, i) => band * perBand + i)));
  const [rows, columns] = [order(size / boxRows, boxRows), order(size / boxColumns, boxColumns)];
  const solution = rows.map((y) => columns.map((x) => symbols[(boxColumns * (y % boxRows) + Math.floor(y / boxRows) + x) % size]));
  return { given: dig(r, solution, SUDOKU_GIVEN[size], (given) => countSudokuSolutions(given) === 1), solution };
}

/* ---------- Colour by answer ---------- */

export const COLORS = { R: '#ef4444', O: '#fb923c', Y: '#fde047', G: '#4ade80', B: '#7dd3fc', P: '#c084fc', N: '#b0764a' } as const;
export type ColorKey = keyof typeof COLORS;

/** 12 × 11 pictures, one letter of COLORS per square. */
export const PICTURES: Record<string, readonly string[]> = {
  house: ['BBBBBBBBBYYB', 'BBBBRRBBBYYB', 'BBBRRRRBBBBB', 'BBRRRRRRBBBB', 'BRRRRRRRRBBB', 'BBOOOOOOBBGB', 'BBOYOOYOBGGG', 'BBOOOOOOBGGG', 'BBOYONNOBBNB', 'BBOOONNOBBNB', 'GGGGGGGGGGGG'],
  fish: ['BBBBBBBBBBBB', 'BBBBOOOOBBBB', 'RBBOOOOOOBBB', 'RRBOOYYOOOBB', 'RRROOYYOOPOB', 'RRROOYYOOOOB', 'RRBOOYYOOOBB', 'RBBOOOOOOBBB', 'BBBBOOOOBBBB', 'BGBBBBBBBGBB', 'GGGYYYYYGGGG'],
  flower: ['BBBBBBBBBBBB', 'BBBRRBBRRBBB', 'BBRRRRRRRRBB', 'BBRRRYYRRRBB', 'BBBRYYYYRBBB', 'BBRRRYYRRRBB', 'BBRRRRRRRRBB', 'BBBRRGGRRBBB', 'BGGBBGGBBGGB', 'BBGGGGGGGGBB', 'NNNNNGGNNNNN'],
  rocket: ['PPPPPRRPPPPP', 'PPPPRRRRPPYP', 'PYPPBBBBPPPP', 'PPPPBYYBPPPP', 'PPPPBYYBPPPP', 'PPPPBBBBPPYP', 'PPPRBBBBRPPP', 'PPRRBBBBRRPP', 'PYRRBBBBRRPP', 'PPPPOYYOPPPP', 'PPPPPOOPPPPP'],
  boat: ['BBBBBBBBBBYY', 'BBBBBNBBBBYY', 'BBBBRNOBBBBB', 'BBBRRNOOBBBB', 'BBRRRNOOOBBB', 'BRRRRNOOOOBB', 'BBBBBNBBBBBB', 'BNNNNNNNNNNB', 'BBNNNNNNNNBB', 'GGGNNNNNNGGG', 'GGGGGGGGGGGG'],
  butterfly: ['GGGGGGGGGGGG', 'GPPPGNNGPPPG', 'GPYPPNNPPYPG', 'GPPPPNNPPPPG', 'GGPPPNNPPPGG', 'GGGPPNNPPGGG', 'GGOOONNOOOGG', 'GOOYONNOYOOG', 'GOOOONNOOOOG', 'GGOOGNNGOOGG', 'GGGGGGGGGGGG'],
};

export type ColorOperation = '+' | '-' | '*';
export interface ColorSheet {
  cells: { a: number; b: number; color: ColorKey }[][];
  key: { color: ColorKey; values: number[] }[];
  operation: ColorOperation;
}

const PAIRS: Record<ColorOperation, readonly (readonly [number, number, number])[]> = (() => {
  const pairs: Record<ColorOperation, [number, number, number][]> = { '+': [], '-': [], '*': [] };
  for (let a = 1; a <= 20; a++) {
    for (let b = 1; b <= 10; b++) {
      if (a <= 10 && a + b >= 4) pairs['+'].push([a, b, a + b]);
      if (a > b && a >= 5) pairs['-'].push([a, b, a - b]);
      if (a >= 2 && a <= 10 && b >= 2) pairs['*'].push([a, b, a * b]);
    }
  }
  return pairs;
})();

export function createColorSheet(r: Random, operation: ColorOperation): ColorSheet {
  const names = Object.keys(PICTURES);
  const picture = PICTURES[names[int(r, 0, names.length - 1)]];
  const used = [...new Set(picture.join(''))] as ColorKey[];
  const byResult = new Map<number, (readonly [number, number, number])[]>();
  for (const pair of PAIRS[operation]) byResult.set(pair[2], [...(byResult.get(pair[2]) ?? []), pair]);
  // Results with a single way to reach them would repeat one exercise across the picture.
  const results = shuffle(r, [...byResult].filter(([, pairs]) => pairs.length > 1).map(([result]) => result));
  const each = Math.min(3, Math.floor(results.length / used.length));
  const key = shuffle(r, used).map((color, i) => ({ color, values: results.slice(i * each, (i + 1) * each).sort((a, b) => a - b) }));
  const cells = picture.map((row) => [...row].map((letter) => {
    const { color, values } = key.find((entry) => entry.color === letter)!;
    const pairs = byResult.get(values[int(r, 0, values.length - 1)])!;
    const [a, b] = pairs[int(r, 0, pairs.length - 1)];
    return { a, b, color };
  }));
  return { cells, key, operation };
}

/* ---------- Multiplication bingo ---------- */

export interface Bingo { cards: number[][]; calls: { a: number; b: number; product: number }[] }

/** One call per product, so a child who has the number can always mark it. */
export function createBingo(r: Random, maxTable: number, cardCount: number): Bingo {
  const facts = new Map<number, [number, number][]>();
  for (let a = 2; a <= maxTable; a++) {
    for (let b = 2; b <= 10; b++) facts.set(a * b, [...(facts.get(a * b) ?? []), [a, b]]);
  }
  const products = [...facts.keys()];
  const calls = products.map((product) => {
    const options = facts.get(product)!;
    const [a, b] = options[int(r, 0, options.length - 1)];
    return { a, b, product };
  }).sort((x, y) => x.product - y.product);
  return { cards: Array.from({ length: cardCount }, () => shuffle(r, products).slice(0, 16)), calls };
}
