import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, g, line } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, bubble, paper, pencil, tick } from '../lib/props.mjs';

/** Parent and child check a page: ticks, an inverse check and one soft circle. */
export const scene = (x) => {
  const d = x.n.division;
  const row = (y, s, o = {}) => x.math(-20, y, s, { size: 50, maxw: 330, ...o });
  return (
    backdrop(x, { base: '#dbe9ff', blob: '#edf4ff', blobAt: [330, 420], blobS: 1.05 }) +
    x.at(
      paper(500, 560, { grid: 40, holes: true }) +
        row(-150, `24 ${d} 6 = 4`) + circle(200, -166, 25, shade(C.mint, 0.75)) + g(tick(1), { x: 200, y: -166 }) +
        // inverse-operation check
        line('M-150,-128 C-190,-100 -190,-86 -158,-74 M-174,-88 L-156,-73 L-176,-64', C.mint, 6) +
        x.math(0, -58, '4 × 6 = 24', { size: 40, fill: shade(C.mint, -0.42), maxw: 280 }) +
        row(48, '15 + 8 = 23') + circle(200, 32, 25, shade(C.mint, 0.75)) + g(tick(1), { x: 200, y: 32 }) +
        row(164, '7 × 6 = 48') +
        line('M10,98 C120,86 186,112 172,156 C156,208 -150,212 -204,164 C-232,108 -110,88 50,96', C.orange, 8) +
        x.math(206, 236, '?', { size: 66, fill: C.orange }),
      { x: 890, y: 362, r: 3 },
    ) +
    x.art(person({ adult: true, style: 'long', hair: HAIR.brown, skin: SKIN.warm, top: C.coral, pattern: 'cardigan', expr: 'smile', look: [8, 5], tilt: 5, len: 420, arms: { r: { e: [170, 200], h: [196, 262], layer: 'behind' } } }), { x: 170, y: 372, s: 0.98 }) +
    x.art(person({ style: 'short', hair: HAIR.brown, skin: SKIN.warm, top: C.sun, pattern: 'stripes', patternColor: C.orange, expr: 'focus', look: [11, 3], tilt: 4, len: 300, arms: { l: { e: [-122, 200], h: [-30, 250] }, r: { e: [118, 210], h: [196, 118], hand: { r: 20 } } } }), { x: 408, y: 458, s: 1 }) +
    x.art(pencil(C.orange, 92), { x: 652, y: 520, r: -128 }) +
    x.at(bubble(x.locale === 'zh' ? 230 : 330, 74, -128 * x.side, 72) + x.text(0, 11, x.copy.ask, { size: 32, maxw: 280, fill: C.navy }), { x: 408, y: 278 }) +
    x.headline(64, 116, { size: 68, maxw: 540 })
  );
};
