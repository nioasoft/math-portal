import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { contact, line, path, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, sparkle } from '../lib/props.mjs';

/** 10×10 table folded along the diagonal: 7×8 and 8×7 are the same 56. */
export const scene = (x) => {
  const u = 48;
  const N = 11;
  const o = (-N * u) / 2;
  let cells = '';
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      if (!r && !c) { cells += x.math(o + u / 2, o + u / 2 + 9, '×', { size: 27, fill: C.navy }); continue; }
      const hd = !r || !c;
      const v = hd ? r + c : r * c;
      const hot = !hd && ((r === 7 && c === 8) || (r === 8 && c === 7));
      const fill = hd ? C.navy : hot ? C.orange : r === c ? C.sun : c > r ? '#ffe6cf' : '#dff3e3';
      cells += rect(o + c * u + 2, o + r * u + 2, u - 4, u - 4, 8, fill) + x.math(o + c * u + u / 2, o + r * u + u / 2 + 7.5, v, { size: hot ? 27 : 21, weight: hd || hot ? 900 : 700, fill: hd || hot ? C.white : c >= r ? '#8a4a16' : '#6aa87a' });
    }
  const p = (r, c) => [o + c * u + u / 2, o + r * u + u / 2];
  const [a, b] = [p(7, 8), p(8, 7)];
  const gift = contact(0, 4, 84) + rect(-70, -92, 140, 94, 10, C.grape) + rect(-78, -112, 156, 34, 9, shade(C.grape, 0.2)) + rect(-14, -112, 28, 114, 0, C.sun) + path('M0,-112 C-50,-116 -58,-164 -28,-160 C-8,-156 0,-130 0,-112 C0,-130 8,-156 28,-160 C58,-164 50,-116 0,-112Z', C.sun) + path('M0,-116 C-26,-120 -34,-146 -24,-146 C-12,-144 -4,-128 0,-116 C4,-128 12,-144 24,-146 C34,-146 26,-120 0,-116Z', shade(C.sun, -0.14));
  return (
    backdrop(x, { base: '#fff0c4', blob: '#fff8e1', blobAt: [420, 420], blobS: 1.1, floor: '#f6cf7a', floorY: 606, glyphColor: '#f1d48a' }) +
    x.at(
      `<g filter="url(#lift)">${rect(o - 16, o - 16, N * u + 32, N * u + 32, 26, C.white)}</g>` + cells +
        line(`M${a[0] - 4},${a[1] + 28} Q${a[0] + 4},${b[1] + 4} ${b[0] + 28},${b[1] + 2}`, C.navy, 5, { opacity: 0 }) +
        rect(a[0] - u / 2 - 2, a[1] - u / 2 - 2, u + 4, u + 4, 10, 'none', { stroke: C.navy, 'stroke-width': 5 }) + rect(b[0] - u / 2 - 2, b[1] - u / 2 - 2, u + 4, u + 4, 10, 'none', { stroke: C.navy, 'stroke-width': 5 }),
      { x: 866, y: 338 },
    ) +
    x.art(person({ style: 'short', hair: HAIR.black, skin: SKIN.tan, top: C.coral, pattern: 'stripes', expr: 'joy', look: [8, 0], tilt: 6, len: 340, arms: { l: { e: [-140, 130], h: [-128, 24], hand: { kind: 'open', r: -14 } }, r: { e: [140, 140], h: [150, 40], hand: { kind: 'point', r: 26 } } } }), { x: 250, y: 384 }) +
    x.art(gift, { x: 462, y: 628, s: 1.08 }) + x.at(x.math(0, 0, '8 × 7', { size: 34, fill: C.white, stroke: shade(C.grape, -0.35), sw: 7 }), { x: 462, y: 594 }) +
    x.art(sparkle(420, 402, 16) + sparkle(540, 420, 20, C.orange) + sparkle(88, 330, 16, C.orange)) +
    x.headline(64, 112, { size: 68, maxw: 480 })
  );
};
