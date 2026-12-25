import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, magnifier, paper } from '../lib/props.mjs';

const cap = path('M-66,-26 C-74,-92 74,-92 66,-26 Q0,-52 -66,-26Z', C.orange) + path('M-66,-26 Q0,-52 66,-26 L62,-14 Q0,-38 -62,-14Z', shade(C.orange, -0.2)) + path('M20,-38 Q84,-40 104,-14 Q70,-14 40,-22Z', shade(C.orange, -0.12)) + circle(0, -76, 7, shade(C.orange, -0.2));

/** 28 students in groups of 4: read, ring the numbers, draw 7 groups. */
export const scene = (x) => {
  const [l1, l2, q] = x.copy.problem;
  const edge = x.rtl ? 268 : -268;
  const a = x.rtl ? 'right' : 'left';
  const t = (y, s, o = {}) => x.text(edge, y, s, { size: 35, weight: 700, anchor: a, maxw: 536, group: 'prob', ...o });
  const group = (cx, cy, i) => circle(cx, cy, 34, i % 2 ? shade(C.sky, 0.78) : shade(C.orange, 0.8), { stroke: i % 2 ? C.sky : C.orange, 'stroke-width': 4 }) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, r]) => circle(cx + p * 12, cy + r * 12, 7.5, C.navy)).join('');
  const chip = (i, y, col) =>
    x.at(rect(-88, -33, 176, 66, 33, col, { filter: 'url(#lift2)' }) + circle(x.rtl ? 56 : -56, 0, 23, C.white) + x.math(x.rtl ? 56 : -56, 11, i + 1, { size: 32, fill: col }) + x.text(x.rtl ? -22 : 22, 10, x.copy.steps[i], { size: 28, fill: C.white, maxw: 96, group: 'steps' }), { x: 446, y });
  return (
    backdrop(x, { base: '#d2eee9', blob: '#e6f7f4', blobAt: [420, 420], blobS: 1.05 }) +
    x.at(
      paper(640, 560, { lines: 62, top: 84, holes: true }) +
        t(-160, l1) + t(-92, l2) + t(-24, q, { weight: 900 }) +
        g([0, 1, 2, 3, 4, 5, 6].map((i) => group(-246 + i * 82, 0, i)).join(''), { y: 90 }) +
        x.math(0, 218, `28 ${x.n.division} 4 = 7`, { size: 62, fill: C.navy }),
      { x: 846, y: 356 },
    ) +
    chip(0, 232, C.sky) + chip(1, 328, C.orange) + chip(2, 448, C.grape) +
    x.art(
      person({ style: 'bob', hair: HAIR.brown, skin: SKIN.light, top: C.coral, collar: 'shirt', expr: 'smile', look: [10, -3], tilt: 4, len: 420, hat: cap, arms: { l: { e: [-128, 214], h: [-30, 268] }, r: { e: [122, 214], h: [120, 128], hand: { r: 12 } } } }) + g(magnifier(48), { x: 176, y: 44, r: 62 }),
      { x: 150, y: 424, s: 0.86 },
    ) +
    x.headline(64, 112, { size: 62, maxw: 400 })
  );
};
