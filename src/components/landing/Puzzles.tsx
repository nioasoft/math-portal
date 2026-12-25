'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/config';
import { formatNumber, operatorSymbol } from '@/lib/math-notation';
import type { Random } from '@/lib/landing/exercises';
import { COLORS, createColorSheet, createMagicSquare, createPyramid, createSudoku, SUDOKU_BOX, type ColorSheet, type Puzzle, type SudokuSize } from '@/lib/landing/printables';
import type { PuzzlePage } from '@/lib/landing/workbooks';

/** Puzzles on one printed page. */
export const PUZZLES_PER_PAGE = { pyramids: 6, magic: 6, color: 1 } as const;
const SUDOKUS: Record<SudokuSize, number> = { 4: 6, 6: 4, 9: 2 };

export type PuzzleData =
    | { kind: 'pyramids'; items: Puzzle[] }
    | { kind: 'magic'; items: (Puzzle & { sum: number })[] }
    | { kind: 'sudoku'; size: SudokuSize; items: Puzzle[] }
    | { kind: 'color'; sheet: ColorSheet };

const times = <T,>(count: number, make: () => T): T[] => Array.from({ length: count }, make);

export function drawPuzzle(page: PuzzlePage, random: Random): PuzzleData {
    switch (page.kind) {
        case 'pyramids': return { kind: 'pyramids', items: times(PUZZLES_PER_PAGE.pyramids, () => createPyramid(random, page.difficulty)) };
        case 'magic': return { kind: 'magic', items: times(PUZZLES_PER_PAGE.magic, () => createMagicSquare(random, page.difficulty)) };
        case 'sudoku': return { kind: 'sudoku', size: page.size, items: times(SUDOKUS[page.size], () => createSudoku(random, page.size)) };
        case 'color': return { kind: 'color', sheet: createColorSheet(random, page.operation) };
    }
}

/** A box is empty, given, or filled in by the answer key. */
function Cell({ given, value, answers }: { given: number | null; value: number; answers: boolean }) {
    const locale = useLocale() as Locale;
    if (given !== null) return formatNumber(given, locale);
    return answers ? <b className="puzzle-answer">{formatNumber(value, locale)}</b> : null;
}

function Color({ sheet, answers }: { sheet: ColorSheet; answers: boolean }) {
    const t = useTranslations('landing.activities.colors');
    const symbol = operatorSymbol(sheet.operation, useLocale() as Locale);
    return (
        <>
            <ul className="puzzle-key">
                {sheet.key.map(({ color, values }) => (
                    <li key={color}><i style={{ background: COLORS[color] }} />{t(color)}: <bdi>{values.join(', ')}</bdi></li>
                ))}
            </ul>
            <table className="puzzle-picture" dir="ltr">
                <tbody>
                    {sheet.cells.map((row, y) => (
                        <tr key={y}>{row.map(({ a, b, color }, x) => <td key={x} style={answers ? { background: COLORS[color] } : undefined}>{a}{symbol}{b}</td>)}</tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}

export function PuzzleView({ data, answers }: { data: PuzzleData; answers: boolean }) {
    const t = useTranslations('landing.activities');
    const locale = useLocale() as Locale;
    if (data.kind === 'color') return <Color sheet={data.sheet} answers={answers} />;

    const kind = data.kind === 'sudoku' ? `sudoku-${data.size}` : data.kind;
    return (
        <div className={`puzzle-grid puzzle-${kind}`}>
            {data.items.map(({ given, solution }, index) => {
                const cell = (y: number, x: number) => <Cell given={given[y][x]} value={solution[y][x]} answers={answers} />;
                if (data.kind === 'pyramids') {
                    return <div key={index} className="pyramid" dir="ltr">{solution.map((row, y) => <div key={y}>{row.map((_, x) => <span key={x}>{cell(y, x)}</span>)}</div>)}</div>;
                }
                const [boxRows, boxColumns] = data.kind === 'sudoku' ? SUDOKU_BOX[data.size] : [3, 3];
                return (
                    <figure key={index}>
                        {data.kind === 'magic' && <figcaption>{t('puzzles.magicSum', { sum: formatNumber(data.items[index].sum, locale) })}</figcaption>}
                        <table className="puzzle-square" dir="ltr">
                            <tbody>
                                {solution.map((row, y) => (
                                    <tr key={y}>{row.map((_, x) => (
                                        <td key={x} data-end={(x + 1) % boxColumns === 0 && x + 1 < row.length} data-bottom={(y + 1) % boxRows === 0 && y + 1 < solution.length}>{cell(y, x)}</td>
                                    ))}</tr>
                                ))}
                            </tbody>
                        </table>
                    </figure>
                );
            })}
        </div>
    );
}
