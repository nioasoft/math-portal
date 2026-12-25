import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import { operatorSymbol } from '@/lib/math-notation';
import { COLORS, PICTURES, type ColorKey, type PrintableSlug } from '@/lib/landing/printables';

const ink = { stroke: '#334155', strokeWidth: 2 };
const text = { textAnchor: 'middle' as const, dominantBaseline: 'central' as const, fontWeight: 800, fill: '#1e293b' };

const grid = (x: number, y: number, cell: number, rows: readonly (readonly (string | number)[])[], fill: (r: number, c: number) => string = () => '#fff') =>
    rows.flatMap((row, r) => row.map((value, c) => (
        <g key={`${r}-${c}`}>
            <rect x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill={fill(r, c)} {...ink} strokeWidth={1.2} />
            <text x={x + (c + 0.5) * cell} y={y + (r + 0.5) * cell} fontSize={cell * 0.5} {...text}>{value}</text>
        </g>
    )));

/** Digits only, so one drawing works in every language. */
const art = (times: string): Record<PrintableSlug, ReactNode> => ({
    'color-by-answer': PICTURES.fish.flatMap((row, y) => [...row].map((letter, x) => (
        <rect key={`${x}-${y}`} x={76 + x * 14} y={14 + y * 14} width={14} height={14} fill={x + y < 17 ? COLORS[letter as ColorKey] : '#fff'} stroke="#64748b" strokeWidth={0.8} />
    ))),
    'number-pyramids': [[24], [11, 13], [4, 7, 6]].flatMap((row, y) => row.map((value, x) => (
        <g key={`${x}-${y}`}>
            <rect x={160 - row.length * 32 + x * 64} y={26 + y * 44} width={64} height={44} fill={y === 2 ? '#ffedd5' : '#fff'} {...ink} />
            {(y === 2 || x === 1) && <text x={192 - row.length * 32 + x * 64} y={48 + y * 44} fontSize={20} {...text}>{value}</text>}
        </g>
    ))),
    'sudoku-for-kids': <>{grid(96, 26, 32, [[1, '', 3, ''], ['', 4, '', 2], [2, '', '', 3], ['', 3, 2, '']])}<path d="M96 26h128v128H96zM160 26v128M96 90h128" fill="none" {...ink} strokeWidth={4} /></>,
    'magic-squares': grid(97, 27, 42, [[2, '', 6], ['', 5, 1], [4, 3, '']], (r, c) => (r === c ? '#e0f2fe' : '#fff')),
    'multiplication-bingo': <>{grid(96, 26, 32, [[12, 35, 8, 24], [42, 18, 56, 6], [9, 64, 20, 81], [30, 16, 49, 27]])}{[0, 1, 2, 3].map((i) => <circle key={i} cx={112 + i * 32} cy={42 + i * 32} r={13} fill="#fb923c" fillOpacity={0.55} />)}</>,
    'multiplication-flash-cards': <><g transform="rotate(-8 125 95)"><rect x={66} y={50} width={118} height={78} rx={8} fill="#fff" {...ink} strokeDasharray="6 4" /><text x={125} y={89} fontSize={30} {...text}>7 {times} 8</text></g><g transform="rotate(6 205 100)"><rect x={150} y={64} width={110} height={74} rx={8} fill="#ffedd5" {...ink} strokeDasharray="6 4" /><text x={205} y={101} fontSize={34} {...text}>56</text></g></>,
    certificate: <><rect x={70} y={22} width={180} height={136} rx={6} fill="#fff" stroke="#fb923c" strokeWidth={6} /><circle cx={160} cy={66} r={24} fill="#fde047" stroke="#c2410c" strokeWidth={2} /><path d="m160 51 4.6 9.8 10.7 1.3-7.9 7.3 2.1 10.6-9.5-5.3-9.5 5.3 2.1-10.6-7.9-7.3 10.7-1.3z" fill="#fb923c" /><path d="M110 108h100M122 124h76M100 144h44M176 144h44" {...ink} strokeLinecap="round" /></>,
});

export function PrintableThumbnail({ slug, locale }: { slug: PrintableSlug; locale: Locale }) {
    return <svg viewBox="0 0 320 180" aria-hidden="true" className="block w-full bg-slate-50">{art(operatorSymbol('*', locale))[slug]}</svg>;
}
