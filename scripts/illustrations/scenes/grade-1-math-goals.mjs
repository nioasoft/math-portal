import { C, HAIR, SKIN, shade } from '../lib/theme.mjs';
import { circle, contact, g, line, path, poly, rect } from '../lib/svg.mjs';
import { person } from '../lib/people.mjs';
import { backdrop, block, table } from '../lib/props.mjs';

/** 8 + 5 = 13 on two ten-frames, next to a first grader with blocks and shapes. */
export const scene = (x) => {
  const u = 54;
  const frame = (ox, fill) =>
    rect(ox - 6, -6, u * 5 + 12, u * 2 + 12, 14, C.navy) +
    Array.from({ length: 10 }, (_, i) => {
      const cx = ox + (i % 5) * u;
      const cy = Math.floor(i / 5) * u;
      return rect(cx + 2, cy + 2, u - 4, u - 4, 7, C.white) + (fill[i] ? circle(cx + u / 2, cy + u / 2 + 2, 19, shade(fill[i], -0.22)) + circle(cx + u / 2, cy + u / 2 - 1, 19, fill[i]) + circle(cx + u / 2 - 6, cy + u / 2 - 7, 5, '#fff', { opacity: 0.5 }) : '');
    }).join('');
  const O = C.orange;
  const S = C.sky;
  return (
    backdrop(x, { base: '#ffeaa8', blob: '#fff5d2', blobAt: [900, 330], blobS: 1.05, glyphColor: '#f2cf62' }) +
    x.art(
      path('M-96,150 C-112,90 -80,84 -60,96 V280 H-100Z', C.coral) + path('M96,150 C112,90 80,84 60,96 V280 H100Z', C.coral) +
        person({ style: 'swoop', hair: HAIR.blond, skin: SKIN.light, top: C.mint, expr: 'happy', tilt: 4, look: [-6, 2], len: 330, arms: { l: { e: [-128, 214], h: [-52, 258], hand: { kind: 'point', r: -52 } }, r: { e: [142, 150], h: [120, 36], hand: { kind: 'open', r: 10 } } } }) +
        line('M-52,92 Q-60,170 -56,262 M52,92 Q60,170 56,262', shade(C.coral, -0.12), 17),
      { x: 970, y: 236, s: 1.06 },
    ) +
    table(x.W, 548, x.H, '#e7a86a') +
    x.at(
      `<g filter="url(#lift)">${rect(-330, -98, 660, 272, 28, C.white)}</g>` +
        x.math(-120, -22, '8', { size: 68, fill: C.orangeDark }) + x.math(-60, -22, '+', { size: 60 }) + x.math(0, -22, '5', { size: 68, fill: '#2f74dc' }) + x.math(60, -22, '=', { size: 60 }) + x.math(140, -22, '13', { size: 68 }) +
        g(frame(-296, [O, O, O, O, O, O, O, O, S, S]) + frame(26, [S, S, S]), { y: 28 }),
      { x: 392, y: 366 },
    ) +
    [[836, C.grape, '1'], [958, C.coral, '2'], [1080, C.sky, '3']].sort((a, b) => x.X(a[0]) - x.X(b[0])).map(([px, col, t]) => x.at(contact(4, 52, 60) + block(96, col) + x.math(0, 26, t, { size: 74, fill: C.white }), { x: px, y: 578 })).join('') +
    x.art(contact(0, 34, 40) + circle(0, 0, 36, C.coral) + circle(-11, -12, 9, '#fff', { opacity: 0.4 }), { x: 130, y: 602 }) +
    x.art(contact(0, 34, 44) + rect(-34, -34, 68, 68, 9, C.mint) + rect(-24, -24, 48, 48, 6, '#fff', { opacity: 0.2 }), { x: 250, y: 602 }) +
    x.art(contact(0, 34, 46) + poly([[0, -36], [-40, 32], [40, 32]], C.sky, { stroke: C.sky, 'stroke-width': 8, 'stroke-linejoin': 'round' }), { x: 378, y: 602 }) +
    x.art(contact(0, 34, 68) + rect(-64, -26, 128, 60, 9, C.grape) + rect(-52, -16, 104, 40, 6, '#fff', { opacity: 0.18 }), { x: 530, y: 602 }) +
    x.headline(64, 116, { size: 72, maxw: 620 })
  );
};
